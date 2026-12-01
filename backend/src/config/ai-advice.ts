import { openai } from "./openai.js";
import { env } from "./env.js";

// Giữ nguyên key/base URL của gateway. Model Gemini dùng API tương thích Chat Completions.
export const generateAdvice = async (instructions: string, input: string): Promise<string | undefined> => {
  if (!openai || !env.OPENAI_MODEL) return undefined;
  const mode = env.OPENAI_API_MODE ?? "auto";
  const chat = mode === "chat_completions" || (mode === "auto" && /(?:^|\/)gemini-/i.test(env.OPENAI_MODEL));
  if (chat) {
    const response = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [{ role: "system", content: instructions }, { role: "user", content: input }],
      max_tokens: env.OPENAI_MAX_OUTPUT_TOKENS,
      temperature: env.OPENAI_TEMPERATURE,
    }, { timeout: 12000, maxRetries: 0 });
    const choice = response.choices?.[0];
    // Không dùng câu bị cắt giữa chừng hoặc bị provider chặn.
    return choice?.finish_reason === "stop" ? choice.message.content?.trim() || undefined : undefined;
  }
  const response = await openai.responses.create({ model: env.OPENAI_MODEL, instructions, input, max_output_tokens: env.OPENAI_MAX_OUTPUT_TOKENS, temperature: env.OPENAI_TEMPERATURE }, { timeout: 12000, maxRetries: 0 });
  return response.output_text?.trim();
};
