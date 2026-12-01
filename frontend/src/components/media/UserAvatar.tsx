import { useState } from "react";
import { assetUrl } from "@/lib/utils";
import type { User } from "@/types";

export const UserAvatar = ({ user, className = "h-9 w-9" }: { user: Pick<User, "fullName" | "avatarUrl">; className?: string }) => {
  const [failedUrl, setFailedUrl] = useState<string>();
  return <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary-100 bg-primary-50 font-bold text-primary-800 ${className}`}>
    {user.avatarUrl && user.avatarUrl !== failedUrl ? <img src={assetUrl(user.avatarUrl)} alt={`Ảnh đại diện ${user.fullName}`} className="h-full w-full object-cover" onError={() => setFailedUrl(user.avatarUrl || undefined)} /> : <span aria-label={`Ảnh đại diện ${user.fullName}`}>{user.fullName.trim().charAt(0).toLocaleUpperCase("vi-VN") || "G"}</span>}
  </span>;
};
