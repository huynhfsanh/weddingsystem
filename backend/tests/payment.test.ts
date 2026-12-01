import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { verifyCasso, transferMatches, validTransferAmount } from "../src/domain/casso.js";
const state = vi.hoisted(() => ({ ledger: new Map<string, any>(), payment: null as any, notifications: 0 }));
const tx = vi.hoisted(() => ({
  user: { findUniqueOrThrow: vi.fn() },
  bankTransaction: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), count: vi.fn() },
  cassoWebhookEvent: { findUnique: vi.fn() },
  contractPayment: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), aggregate: vi.fn() },
  weddingContract: { update: vi.fn() }, notification: { create: vi.fn() }, auditLog: { create: vi.fn() },
}));
vi.mock("../src/services/email.service.js", () => ({ sendPaymentSuccessEmail: vi.fn() }));
vi.mock("../src/config/env.js", () => ({ env: { CASSO_ACCOUNT_NUMBER: "configured-account" } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { $transaction: (fn: (db: typeof tx) => unknown) => fn(tx), contractPayment: { findUnique: vi.fn().mockResolvedValue(null) } } }));
import { applyTransfer } from "../src/services/payment.service.js";
const transfer = (reference: string, amount: unknown) => ({ provider: "casso" as const, reference, amount, accountNumber: "configured-account", description: "Thanh toan GWABC123", payload: { id: reference } });
beforeEach(() => {
  vi.resetAllMocks(); state.ledger.clear(); state.notifications = 0;
  tx.user.findUniqueOrThrow.mockResolvedValue({ fullName: "QA", email: "qa@example.test" });
  state.payment = { id: "payment-1", contractId: "contract-1", transferContent: "GWABC123", transactionCode: "PAY123", receivedAmount: 0, expectedAmount: 100, status: "PENDING", type: "DEPOSIT", externalReference: null, contract: { signature: {}, customerId: "customer-1", totalAmount: 200, depositAmount: 100, status: "PENDING_DEPOSIT" } };
  tx.bankTransaction.findUnique.mockImplementation(async ({ where }) => state.ledger.get(where.providerReference) || null);
  tx.bankTransaction.create.mockImplementation(async ({ data }) => { const row = { id: `row-${state.ledger.size}`, ...data }; state.ledger.set(data.providerReference, row); return row; });
  tx.bankTransaction.update.mockImplementation(async ({ where, data }) => { const row = [...state.ledger.values()].find((item) => item.id === where.id); return Object.assign(row, data); });
  tx.bankTransaction.count.mockImplementation(async () => [...state.ledger.values()].filter((row) => row.paymentId === state.payment.id).length);
  tx.contractPayment.findUnique.mockImplementation(async () => state.payment);
  tx.contractPayment.findMany.mockImplementation(async () => [state.payment]);
  tx.contractPayment.update.mockImplementation(async ({ data }) => Object.assign(state.payment, data));
  tx.contractPayment.aggregate.mockImplementation(async () => ({ _sum: { receivedAmount: state.payment.receivedAmount } }));
  tx.notification.create.mockImplementation(async () => { state.notifications++; });
});
describe("Xác thực và mã tham chiếu", () => {
  it("legacy chỉ nhận secure-token đúng", () => {
    expect(verifyCasso({}, "legacy", "secret", "secret")).toBe(true);
    expect(verifyCasso({}, "legacy", "secret", "wrong")).toBe(false);
    expect(verifyCasso({}, "legacy", undefined, "secret")).toBe(false);
  });
  it("V2 SHA-512 trên timestamp và JSON sắp khóa; sai body/chữ ký bị chặn", () => {
    const body = { error: 0, data: { id: 9, amount: 100 } };
    const signature = createHmac("sha512", "test-key").update('123.{"data":{"amount":100,"id":9},"error":0}').digest("hex");
    expect(verifyCasso(body, "v2", "test-key", undefined, `t=123,v1=${signature}`)).toBe(true);
    expect(verifyCasso({ ...body, error: 1 }, "v2", "test-key", undefined, `t=123,v1=${signature}`)).toBe(false);
    expect(verifyCasso(body, "v2", "test-key", "test-key", "sha256=abc")).toBe(false);
  });
  it("không khớp mã chỉ là phần đầu của mã khác", () => {
    expect(transferMatches("CK gwabc123 cam on", "GWABC123")).toBe(true);
    expect(transferMatches("GWABC1234", "GWABC123")).toBe(false);
    expect(transferMatches("XGWABC123", "GWABC123")).toBe(false);
  });
  it("chặn tiền âm, NaN, infinity, phân số và chuỗi ép kiểu", () => {
    for (const value of [-1, 0, NaN, Infinity, 1.5, "100"]) expect(validTransferAmount(value)).toBe(false);
  });
});
describe("Sổ giao dịch và đối soát", () => {
  it("thu quyết toán giữ phần nợ hư hại, không chỉ trừ theo giá hợp đồng gốc", async () => {
    state.payment.contract.damageAmount = 50;
    await applyTransfer(transfer("damage-balance", 100));
    const data = tx.weddingContract.update.mock.calls[0]![0].data;
    expect(Number(data.remainingAmount)).toBe(150);
  });
  it("đúng tiền chuyển thành SUCCESS và cập nhật đủ cọc", async () => {
    await applyTransfer(transfer("1", 100)); expect(state.payment.status).toBe("SUCCESS");
    expect(tx.weddingContract.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: "DEPOSITED" }) }));
  });
  it("cộng dồn nhiều lần thiếu tiền; gửi lại webhook không tính trùng", async () => {
    await applyTransfer(transfer("1", 40)); expect(state.payment.status).toBe("PARTIAL");
    const duplicate = await applyTransfer(transfer("1", 40)); expect(duplicate.duplicate).toBe(true);
    await applyTransfer(transfer("2", 60)); expect(Number(state.payment.receivedAmount)).toBe(100);
    expect(state.payment.status).toBe("SUCCESS"); expect(state.notifications).toBe(2);
  });
  it("tiền dư được ghi nhận và đánh dấu đối soát", async () => {
    const result = await applyTransfer(transfer("1", 150));
    expect(state.payment.status).toBe("OVERPAID"); expect(result.transaction.requiresReview).toBe(true);
  });
  it("sai mã được lưu nhưng không cập nhật hợp đồng", async () => {
    const result = await applyTransfer({ ...transfer("1", 100), description: "SAIMACODE" });
    expect(result.transaction.requiresReview).toBe(true); expect(tx.contractPayment.update).not.toHaveBeenCalled();
  });
  it("sai tài khoản nhận hoặc tiền không hợp lệ phải đối soát", async () => {
    expect((await applyTransfer({ ...transfer("1", 100), accountNumber: "other-account" })).transaction.requiresReview).toBe(true);
    expect((await applyTransfer(transfer("2", -100))).transaction.amount).toBeNull();
    expect(tx.contractPayment.update).not.toHaveBeenCalled();
  });
  it("không cộng tiền vào hợp đồng hủy hoặc chưa ký", async () => {
    state.payment.contract.status = "CANCELLED"; await applyTransfer(transfer("1", 100));
    state.payment.contract.status = "PENDING_DEPOSIT"; state.payment.contract.signature = null; await applyTransfer(transfer("2", 100));
    expect(tx.contractPayment.update).not.toHaveBeenCalled();
  });
  it("không đếm lại chứng từ đã xử lý bởi phiên bản cũ", async () => {
    tx.cassoWebhookEvent.findUnique.mockResolvedValue({ processed: true });
    expect((await applyTransfer(transfer("1", 100))).duplicate).toBe(true);
    expect(tx.contractPayment.update).not.toHaveBeenCalled();
  });
  it("chặn mã giao dịch tái dùng với số tiền khác", async () => {
    await applyTransfer(transfer("1", 100));
    await expect(applyTransfer(transfer("1", 200))).rejects.toMatchObject({ statusCode: 409 });
  });
  it("giao dịch đến chậm sau đủ tiền vẫn được ghi nhận phần dư", async () => {
    await applyTransfer(transfer("1", 100)); await applyTransfer(transfer("2", 20));
    expect(Number(state.payment.receivedAmount)).toBe(120); expect(state.payment.status).toBe("OVERPAID");
  });
  it("Admin gán chứng từ sai mã vào khoản đã kiểm chứng, không cộng lần hai", async () => {
    const row = (await applyTransfer({ ...transfer("1", 100), description: "SAIMACODE" })).transaction;
    expect(row.paymentId).toBeUndefined();
    await applyTransfer({ ...transfer("1", 100), paymentId: "payment-1", resolution: { id: row.id, userId: "admin-1", reason: "Đã đối chiếu sao kê ngân hàng" } });
    expect(Number(state.payment.receivedAmount)).toBe(100);
    await expect(applyTransfer({ ...transfer("1", 100), paymentId: "payment-1", resolution: { id: row.id, userId: "admin-1", reason: "Gửi lại" } })).rejects.toMatchObject({ statusCode: 409 });
    expect(Number(state.payment.receivedAmount)).toBe(100);
  });

  it("không dùng khoản REFUND để ghi nhận tiền vào", async () => {
    state.payment.type = "REFUND";
    const result = await applyTransfer({ ...transfer("refund-1", 100), paymentId: state.payment.id });
    expect(result.transaction.requiresReview).toBe(true); expect(tx.contractPayment.update).not.toHaveBeenCalled();
  });

});

describe("Phiếu thu tiền mặt", () => {
  it("thu tiền mặt ghi người thu, cập nhật số dư và không cộng hai lần cùng phiếu", async () => {
    const input = { provider: "cash" as const, reference: "PT-001", paymentId: "payment-1", amount: 40, actorId: "admin-1", payload: { receiptNumber: "PT-001", note: "Đã nhận trực tiếp" } };
    const first = await applyTransfer(input); expect(first.credited).toBe(true); expect(Number(state.payment.receivedAmount)).toBe(40);
    const second = await applyTransfer(input); expect(second.duplicate).toBe(true); expect(Number(state.payment.receivedAmount)).toBe(40);
    expect(tx.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ userId: "admin-1", action: "RECEIVE_CASH_PAYMENT" }) }));
  });
  it("không nhận vượt khoản phải thu hoặc thiếu người thu", async () => {
    await expect(applyTransfer({ provider: "cash", reference: "PT-002", paymentId: "payment-1", amount: 101, actorId: "admin-1", payload: {} })).rejects.toMatchObject({ statusCode: 409 });
    await expect(applyTransfer({ provider: "cash", reference: "PT-003", paymentId: "payment-1", amount: 50, payload: {} })).rejects.toMatchObject({ statusCode: 422 });
    expect(tx.bankTransaction.create).not.toHaveBeenCalled();
  });
  it("hợp đồng chưa ký không được xác nhận tiền mặt", async () => {
    state.payment.contract.signature = null;
    await expect(applyTransfer({ provider: "cash", reference: "PT-004", paymentId: "payment-1", amount: 50, actorId: "admin-1", payload: {} })).rejects.toMatchObject({ statusCode: 409 });
    expect(tx.bankTransaction.create).not.toHaveBeenCalled();
  });
});

it("Admin có thể thu nợ tiền mặt của hợp đồng đã hoàn thành, không thu vượt số còn nợ", async () => {
  state.payment.type = "REMAINING"; state.payment.contract.status = "COMPLETED"; state.payment.contract.remainingAmount = 100;
  const result = await applyTransfer({ provider: "cash", reference: "PT-COMPLETED", paymentId: "payment-1", amount: 100, actorId: "admin-1", payload: {} });
  expect(result.credited).toBe(true);
  expect(tx.weddingContract.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: "COMPLETED" }) }));
});
