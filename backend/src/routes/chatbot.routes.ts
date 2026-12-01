import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { answerChatMessage } from "../services/chatbot.service.js";
import { HISTORY_DAYS, HISTORY_LIMIT } from "../domain/chatbot-context.js";

const router = Router();
router.use(authenticate);

const ownedConversation = async (id: string, userId: string) => {
  const conversation = await prisma.chatbotConversation.findFirst({ where: { id, userId }, include: { messages: { where: { createdAt: { gte: new Date(Date.now() - HISTORY_DAYS * 86400000) } }, orderBy: { createdAt: "desc" }, take: HISTORY_LIMIT } } });
  if (!conversation) throw new ApiError(404, "Khong tim thay cuoc tro chuyen");
  conversation.messages.reverse();
  return conversation;
};

router.post("/conversations", asyncHandler(async (req, res) => {
  const { title } = z.object({ title: z.string().max(100).optional() }).parse(req.body);
  const data = await prisma.chatbotConversation.create({ data: { userId: req.auth!.userId, title: title || "Tu van tiec cuoi" } });
  res.status(201).json({ success: true, data });
}));
router.get("/conversations", asyncHandler(async (req, res) => {
  const data = await prisma.chatbotConversation.findMany({ where: { userId: req.auth!.userId }, include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { updatedAt: "desc" }, take: 30 });
  res.json({ success: true, data });
}));
router.get("/conversations/:id", asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ownedConversation(req.params.id!, req.auth!.userId) });
}));
router.post("/conversations/:id/messages", asyncHandler(async (req, res) => {
  const { message, requestId } = z.object({ message: z.string().trim().min(1).max(2000), requestId: z.string().uuid().optional() }).parse(req.body);
  const conversation = await ownedConversation(req.params.id!, req.auth!.userId);
  const existing = requestId ? await prisma.chatbotMessage.findFirst({ where: { conversationId: conversation.id, clientRequestId: requestId, role: "USER" } }) : null;
  if (existing && existing.content !== message) throw new ApiError(409, "Mã gửi lại không khớp câu hỏi ban đầu.");
  const cached = requestId ? await prisma.chatbotMessage.findFirst({ where: { conversationId: conversation.id, clientRequestId: requestId, role: "ASSISTANT" } }) : null;
  if (cached) { res.status(200).json({ success: true, data: cached }); return; }
  if (!existing) {
    try { await prisma.chatbotMessage.create({ data: { conversationId: conversation.id, role: "USER", content: message, clientRequestId: requestId } }); }
    catch (error) {
      if (requestId && error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new ApiError(409, "Câu hỏi đang được xử lý. Vui lòng chờ rồi gửi lại.");
      throw error;
    }
  }
  const answer = await answerChatMessage(message, conversation.messages.filter((m) => !requestId || m.clientRequestId !== requestId), req.auth!.userId);
  let data;
  try {
    data = await prisma.chatbotMessage.create({ data: { conversationId: conversation.id, role: "ASSISTANT", content: answer.content, media: JSON.parse(JSON.stringify(answer.media)) as Prisma.InputJsonValue, clientRequestId: requestId } });
  } catch (error) {
    if (!(requestId && error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
    data = await prisma.chatbotMessage.findFirst({ where: { conversationId: conversation.id, clientRequestId: requestId, role: "ASSISTANT" } });
    if (!data) throw error;
  }
  await prisma.chatbotConversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } });
  res.status(201).json({ success: true, data: { ...data, mode: answer.mode, notice: answer.notice } });
}));
router.delete("/conversations/:id", asyncHandler(async (req, res) => {
  await ownedConversation(req.params.id!, req.auth!.userId);
  await prisma.chatbotConversation.delete({ where: { id: req.params.id! } });
  res.status(204).send();
}));

export { router as chatbotRouter };
