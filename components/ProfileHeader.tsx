"use client";

import { useRef, useState } from "react";
import { Pencil } from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUploadThing } from "@/lib/uploadthing";

type ProfileHeaderProps = {
  user: {
    id: string;
    username: string;
    bio: string | null;
    profilePic: string | null;
    role: "Student" | "Teacher";
  };
  teacherProfile?: {
    subject: string;
    price30: string;
    price60: string;
  } | null;
  followersCount: number;
  isOwnProfile: boolean;
  actionSlot?: React.ReactNode;
  onSaveBio?: (userId: string, formData: FormData) => void | Promise<void>;
  onSaveAvatar?: (userId: string, url: string) => void | Promise<void>;
};

export function ProfileHeader({
  user,
  teacherProfile,
  followersCount,
  isOwnProfile,
  actionSlot,
  onSaveBio,
  onSaveAvatar,
}: ProfileHeaderProps) {
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onClientUploadComplete: (res) => {
      const url = res?.[0]?.ufsUrl;
      if (url) setPendingAvatarUrl(url);
    },
    onUploadError: (error) => {
      console.error("Avatar upload failed:", error);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) startUpload([file]);
    e.target.value = "";
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center text-center">
        {isOwnProfile ? (
          <div className="group relative h-28 w-28">
            <Avatar className="h-28 w-28 border-2 border-zinc-200">
              <AvatarImage
                src={pendingAvatarUrl ?? user.profilePic ?? undefined}
                alt={user.username}
              />
              <AvatarFallback className="bg-zinc-100 text-3xl font-semibold text-zinc-600">
                {user.username?.charAt(0).toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              aria-label="Edit profile photo"
              className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-black/0 text-white opacity-0 transition-all duration-150 group-hover:bg-black/40 group-hover:opacity-100 cursor-pointer disabled:cursor-wait"
            >
              <Pencil className="h-5 w-5" />
              <span className="text-[11px] font-medium">
                {isUploading ? "Uploading..." : "Edit photo"}
              </span>
            </button>
          </div>
        ) : (
          <Avatar className="h-28 w-28 border-2 border-zinc-200">
            <AvatarImage src={user.profilePic ?? ""} alt={user.username} />
            <AvatarFallback className="bg-zinc-100 text-3xl font-semibold text-zinc-600">
              {user.username?.charAt(0).toUpperCase() ?? "?"}
            </AvatarFallback>
            <AvatarBadge className="h-5 w-5 border-2 border-white bg-green-500" />
          </Avatar>
        )}

        {isOwnProfile && pendingAvatarUrl && (
          <div className="mt-2 flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={async () => {
                await onSaveAvatar?.(user.id, pendingAvatarUrl);
                setPendingAvatarUrl(null);
              }}
            >
              Save
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setPendingAvatarUrl(null)}
            >
              Cancel
            </Button>
          </div>
        )}

        <h1 className="mt-4 text-xl font-bold text-black">{user.username}</h1>

        {teacherProfile && (
          <p className="mt-0.5 text-sm font-medium text-sky-700">
            {teacherProfile.subject} teacher
          </p>
        )}

        <span className="mt-2 rounded-full bg-black px-3 py-1 text-xs font-medium text-white">
          {user.role}
        </span>

        {user.role === "Teacher" && (
          <p className="mt-2 text-sm text-zinc-400">⭐ — no ratings yet</p>
        )}

        <div className="mt-4 grid w-full grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 text-center">
          <div className="bg-white px-2 py-3">
            <p className="text-lg font-bold text-black">—</p>
            <p className="text-xs text-zinc-500">
              {user.role === "Teacher" ? "Students" : "Following"}
            </p>
          </div>
          <div className="bg-white px-2 py-3">
            <p className="text-lg font-bold text-black">
              {followersCount ? followersCount : 0}
            </p>
            <p className="text-xs text-zinc-500">
              {user.role === "Teacher" ? "Followers" : "Sessions"}
            </p>
          </div>
        </div>
      </div>

      {teacherProfile && (
        <div className="mt-5 space-y-3 border-t border-zinc-100 pt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">30 min lesson</span>
            <span className="font-semibold text-black">
              ${teacherProfile.price30}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">60 min lesson</span>
            <span className="font-semibold text-black">
              ${teacherProfile.price60}
            </span>
          </div>
        </div>
      )}

      {actionSlot && <div className="mt-5">{actionSlot}</div>}

      <div className="mt-5 border-t border-zinc-100 pt-5 text-left">
        {isEditingBio ? (
          <form
            className="space-y-2"
            action={async (formData) => {
              await onSaveBio?.(user.id, formData);
              setIsEditingBio(false);
            }}
          >
            <Textarea
              name="bio"
              defaultValue={user.bio ?? ""}
              placeholder="Tell students a bit about yourself..."
              className="h-24 w-full border-zinc-300 focus-visible:ring-sky-500"
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setIsEditingBio(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-1">
            {user.bio ? (
              <p className="text-sm leading-relaxed text-zinc-600">
                {user.bio}
              </p>
            ) : (
              <p className="text-sm italic text-zinc-400">No bio yet.</p>
            )}
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setIsEditingBio(true)}
                className="text-xs cursor-pointer font-medium text-sky-700 underline underline-offset-2"
              >
                Edit bio
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
