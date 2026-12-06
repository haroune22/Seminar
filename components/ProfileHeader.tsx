"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UploadButton } from "@/lib/uploadthing";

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
  //   onSaveBio?: (formData: FormData) => void | Promise<void>;
  //   onSaveAvatar?: (url: string) => void | Promise<void>;
};

export function ProfileHeader({
  user,
  subjectBadge,
  isOwnProfile,
  actionSlot,
  //   onSaveBio,
  //   onSaveAvatar,
}: ProfileHeaderProps) {
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start">
      <div className="flex shrink-0 flex-col items-center gap-2">
        <Avatar className="h-28 w-28 border-2 border-zinc-200">
          <AvatarImage
            src={pendingAvatarUrl ?? user.profilePic ?? ""}
            alt={user.username}
          />
          <AvatarFallback className="bg-zinc-100 text-3xl font-semibold text-zinc-600">
            {user.username?.charAt(0).toUpperCase() ?? "?"}
          </AvatarFallback>
          <AvatarBadge className="h-5 w-5 border-2 border-white bg-green-500" />
        </Avatar>

        {isOwnProfile &&
          (isEditingAvatar ? (
            <div className="flex flex-col items-center gap-2">
              <UploadButton
                endpoint="imageUploader"
                onClientUploadComplete={(res) => {
                  const url = res?.[0]?.ufsUrl;
                  if (url) setPendingAvatarUrl(url);
                }}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={!pendingAvatarUrl}
                  //   onClick={async () => {
                  //     if (pendingAvatarUrl) {
                  //       // TODO: onSaveAvatar should call your update-user server action
                  //       await onSaveAvatar?.(pendingAvatarUrl);
                  //     }
                  //     setIsEditingAvatar(false);
                  //   }}
                >
                  Save
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setPendingAvatarUrl(null);
                    setIsEditingAvatar(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="border-black text-black hover:bg-black hover:text-white"
              onClick={() => setIsEditingAvatar(true)}
            >
              Edit photo
            </Button>
          ))}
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
            // action={async (formData) => {
            //   // TODO: onSaveBio should call your update-user server action
            //   await onSaveBio?.(formData);
            //   setIsEditingBio(false);
            // }}
          >
            <Textarea
              name="bio"
              defaultValue={user.bio ?? ""}
              placeholder="Tell students a bit about yourself..."
              className="min-h-24 w-full border-zinc-300 focus-visible:ring-sky-500"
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
                className="text-xs font-medium text-sky-700 underline underline-offset-2"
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
