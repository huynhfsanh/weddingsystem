import { expect, it } from "vitest";
import { chatbotExamples, matchChatbotExample, relevantChatbotExamples } from "../src/domain/chatbot-examples.js";
import { normalizeChat } from "../src/domain/chatbot-language.js";
it("bộ ví dụ không trùng câu có ý định khác nhau", () => {
  const questions = chatbotExamples.flatMap((group) => group.questions.map(normalizeChat));
  expect(new Set(questions).size).toBe(questions.length); expect(questions.length).toBeGreaterThanOrEqual(140);
});
it("viết tắt không làm đổi 50k và không nhận từ khóa nằm trong từ khác", () => {
  expect(normalizeChat("50k ko đủ, đc không?")).toBe("50k khong du duoc khong");
  expect(matchChatbotExample("Có nhận tiền mặt ko?")?.topic).toBe("CASH");
  expect(matchChatbotExample("không biết bạn muốn gì")).toBeUndefined();
});
it("few-shot chỉ đưa số ví dụ liên quan có giới hạn, không nhét toàn bộ dữ liệu", () => {
  expect(relevantChatbotExamples("Tôi muốn tải hợp đồng để in ra").length).toBeGreaterThan(0);
  expect(relevantChatbotExamples("Tôi muốn tải hợp đồng để in ra").length).toBeLessThanOrEqual(3);
  expect(relevantChatbotExamples("xyz abc")).toEqual([]);
});
