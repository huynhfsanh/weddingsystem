import { beforeEach, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ model: "gemini-3.5-flash-lite", mode: "auto", chat: vi.fn(), responses: vi.fn() }));
vi.mock("../src/config/env.js", () => ({ env: { get OPENAI_MODEL() { return state.model; }, get OPENAI_API_MODE() { return state.mode; }, OPENAI_MAX_OUTPUT_TOKENS: 800, OPENAI_TEMPERATURE: 0.3 } }));
vi.mock("../src/config/openai.js", () => ({ openai: { chat: { completions: { create: state.chat } }, responses: { create: state.responses } } }));
import { generateAdvice } from "../src/config/ai-advice.js";
beforeEach(() => {
  vi.resetAllMocks(); state.model = "gemini-3.5-flash-lite"; state.mode = "auto";
  state.chat.mockResolvedValue({ choices: [{ finish_reason: "stop", message: { content: "Bạn thích không gian ngoài trời hay trong nhà?" } }] });
  state.responses.mockResolvedValue({ output_text: "Hãy chọn phong cách bạn thích." });
});
it("Gemini dùng chat completions, truyền đủ chỉ dẫn và ngữ cảnh, không gọi Responses", async () => {
  expect(await generateAdvice("Chỉ dẫn tiếng Việt", "Dữ liệu gói và câu hỏi")).toContain("ngoài trời");
  expect(state.chat).toHaveBeenCalledWith({ model: "gemini-3.5-flash-lite", messages: [{ role: "system", content: "Chỉ dẫn tiếng Việt" }, { role: "user", content: "Dữ liệu gói và câu hỏi" }], max_tokens: 800, temperature: 0.3 }, { timeout: 12000, maxRetries: 0 });
  expect(state.responses).not.toHaveBeenCalled();
});
it("không chuyển gói, ngày, tiền sang provider khác khi provider lỗi", async () => {
  state.chat.mockRejectedValue(new Error("unavailable"));
  await expect(generateAdvice("system", "context")).rejects.toThrow("unavailable");
  expect(state.responses).not.toHaveBeenCalled();
});
it.each(["length", "content_filter"])("không dùng câu trả lời bị %s", async (finish_reason) => {
  state.chat.mockResolvedValue({ choices: [{ finish_reason, message: { content: "Câu dở dang" } }] });
  expect(await generateAdvice("system", "context")).toBeUndefined();
});
it("model cũ vẫn dùng Responses khi chọn rõ model cũ", async () => {
  state.model = "legacy-model";
  expect(await generateAdvice("system", "context")).toContain("phong cách"); expect(state.responses).toHaveBeenCalledOnce(); expect(state.chat).not.toHaveBeenCalled();
});
it("gateway cho phép ép kiểu Chat Completions qua cấu hình", async () => {
  state.model = "gateway-model"; state.mode = "chat_completions";
  await generateAdvice("system", "context"); expect(state.chat).toHaveBeenCalledOnce();
});
