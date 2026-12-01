import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { withStoredImage } from "../validators/image-input.js";

export const avatarUserSelect = { id: true, email: true, fullName: true, phone: true, avatarUrl: true, status: true, role: { select: { code: true, name: true } } } as const;
const findAvatarUser = async (id: string) => {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: { select: { code: true } } } });
  if (!user) throw new ApiError(404, "Không tìm thấy tài khoản.");
  if (!["ADMIN", "STAFF"].includes(user.role.code)) throw new ApiError(403, "Chức năng ảnh đại diện dành cho admin và nhân viên.");
  return user;
};
export const saveUserAvatar = async (id: string, file: Express.Multer.File | undefined) => {
  if (!file || file.size === 0) throw new ApiError(422, "Vui lòng chọn ảnh đại diện.");
  await findAvatarUser(id);
  return withStoredImage(file, (url) => prisma.user.update({ where: { id }, data: { avatarUrl: url! }, select: avatarUserSelect }));
};
export const clearUserAvatar = async (id: string) => {
  await findAvatarUser(id);
  return prisma.user.update({ where: { id }, data: { avatarUrl: null }, select: avatarUserSelect });
};
