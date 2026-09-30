import { getInitials } from "@/lib/utils";

interface ProfileAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeMap = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-20 h-20 text-xl",
};

export function ProfileAvatar({ name, avatarUrl, size = "md" }: ProfileAvatarProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || "Profile"}
        className={`${sizeMap[size]} rounded-full object-cover border-2 border-purple/10`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size]} rounded-full bg-purple-lighter flex items-center justify-center font-heading font-600 text-purple border-2 border-purple/10`}
    >
      {getInitials(name)}
    </div>
  );
}
