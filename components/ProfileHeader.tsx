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
  subjectBadge?: string;
  isOwnProfile: boolean;
  actionSlot?: React.ReactNode;
  onSaveBio?: (userId: string, formData: FormData) => void | Promise<void>;
  onSaveAvatar?: (userId: string, url: string) => void | Promise<void>;
};

export function ProfileHeader({
  user,
  subjectBadge,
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
    <div className="flex flex-col gap-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start">
      <div className="flex shrink-0 flex-col items-center gap-2">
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
          <div className="flex gap-2">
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
      </div>

      <div className="flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-black">{user.username}</h1>
          <span className="rounded-full bg-black px-3 py-1 text-xs font-medium text-white">
            {user.role}
          </span>
          {subjectBadge && (
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700">
              {subjectBadge}
            </span>
          )}
        </div>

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
              className="h-20 w-full border-zinc-300 focus-visible:ring-sky-500"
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
          <div className="flex items-start gap-2">
            {user.bio ? (
              <p className="max-w-xl text-sm leading-relaxed text-zinc-600">
                {user.bio}
              </p>
            ) : (
              <p className="max-w-xl text-sm italic text-zinc-400">
                No bio yet.
              </p>
            )}
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setIsEditingBio(true)}
                className="text-xs cursor-pointer font-medium text-sky-700 underline underline-offset-2"
              >
                Edit
              </button>
            )}
          </div>
        )}

        {user.role === "Teacher" && (
          <p className="text-sm text-zinc-400">⭐ — no ratings yet</p>
        )}
      </div>

      {actionSlot}
    </div>
  );
}
