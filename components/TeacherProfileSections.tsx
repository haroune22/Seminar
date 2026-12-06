"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UploadButton } from "@/lib/uploadthing";
import { subjects } from "@/lib/data";

type TeacherProfile = {
  subject: string;
  price30: string;
  price60: string;
  video: string | null;
  resume: string | null;
  workExp: string | null;
};

type TeacherProfileSectionsProps = {
  teacherProfile: TeacherProfile;
  isOwnProfile: boolean;
  /** Wire these to your real update-teacher-profile server actions. */
  onSaveTeaching?: (formData: FormData) => void | Promise<void>;
  onSaveVideo?: (url: string) => void | Promise<void>;
  onSaveExperience?: (formData: FormData) => void | Promise<void>;
};

function SectionCard({
  title,
  isOwnProfile,
  isEditing,
  onEdit,
  children,
}: {
  title: string;
  isOwnProfile: boolean;
  isEditing: boolean;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-black">{title}</h2>
        {isOwnProfile && !isEditing && (
          <button
            type="button"
            onClick={onEdit}
            className="text-xs font-medium text-sky-700 underline underline-offset-2"
          >
            Edit
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

export function TeacherProfileSections({
  teacherProfile,
  isOwnProfile,
  onSaveTeaching,
  onSaveVideo,
  onSaveExperience,
}: TeacherProfileSectionsProps) {
  const [editingIntro, setEditingIntro] = useState(false);
  const [pendingVideoUrl, setPendingVideoUrl] = useState<string | null>(null);

  const [editingTeach, setEditingTeach] = useState(false);

  const [editingExperience, setEditingExperience] = useState(false);
  const [pendingResumeUrl, setPendingResumeUrl] = useState<string | null>(null);

  return (
    <>
      <SectionCard
        title="Introduction"
        isOwnProfile={isOwnProfile}
        isEditing={editingIntro}
        onEdit={() => setEditingIntro(true)}
      >
        {editingIntro ? (
          <div className="space-y-3">
            {teacherProfile.video && !pendingVideoUrl && (
              <video
                controls
                className="aspect-video w-full rounded-lg bg-black"
              >
                <source src={teacherProfile.video} type="video/mp4" />
              </video>
            )}
            <UploadButton
              endpoint="videoUploader"
              onClientUploadComplete={(res) => {
                const url = res?.[0]?.ufsUrl;
                if (url) setPendingVideoUrl(url);
              }}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                disabled={!pendingVideoUrl}
                onClick={async () => {
                  if (pendingVideoUrl) {
                    await onSaveVideo?.(pendingVideoUrl);
                  }
                  setPendingVideoUrl(null);
                  setEditingIntro(false);
                }}
              >
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setPendingVideoUrl(null);
                  setEditingIntro(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : teacherProfile.video ? (
          <video controls className="aspect-video w-full rounded-lg bg-black">
            <source src={teacherProfile.video} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-lg bg-zinc-100 text-sm text-zinc-400">
            No intro video yet
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="What I teach"
        isOwnProfile={isOwnProfile}
        isEditing={editingTeach}
        onEdit={() => setEditingTeach(true)}
      >
        {editingTeach ? (
          <form
            className="space-y-4"
            action={async (formData) => {
              await onSaveTeaching?.(formData);
              setEditingTeach(false);
            }}
          >
            <div className="space-y-2">
              <Select name="subject" defaultValue={teacherProfile.subject}>
                <SelectTrigger className="h-12 w-full border-zinc-300 focus:ring-sky-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="price30"
                type="number"
                min="0"
                step="0.01"
                defaultValue={teacherProfile.price30}
                className="h-12 w-full border-zinc-300 focus-visible:ring-sky-500"
              />
              <Input
                name="price60"
                type="number"
                min="0"
                step="0.01"
                defaultValue={teacherProfile.price60}
                className="h-12 w-full border-zinc-300 focus-visible:ring-sky-500"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setEditingTeach(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-sky-50 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                Subject
              </p>
              <p className="mt-1 font-semibold text-black">
                {teacherProfile.subject}
              </p>
            </div>
            <div className="rounded-lg bg-sky-50 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                30 min
              </p>
              <p className="mt-1 font-semibold text-black">
                ${teacherProfile.price30}
              </p>
            </div>
            <div className="rounded-lg bg-sky-50 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                60 min
              </p>
              <p className="mt-1 font-semibold text-black">
                ${teacherProfile.price60}
              </p>
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Experience"
        isOwnProfile={isOwnProfile}
        isEditing={editingExperience}
        onEdit={() => setEditingExperience(true)}
      >
        {editingExperience ? (
          <div className="space-y-4">
            <form
              id="experience-form"
              className="space-y-2"
              action={async (formData) => {
                formData.set(
                  "resume",
                  pendingResumeUrl ?? teacherProfile.resume ?? "",
                );
                await onSaveExperience?.(formData);
                setPendingResumeUrl(null);
                setEditingExperience(false);
              }}
            >
              <Textarea
                name="workExp"
                defaultValue={teacherProfile.workExp ?? ""}
                className="min-h-32 w-full border-zinc-300 focus-visible:ring-sky-500"
              />
            </form>

            <div className="space-y-2">
              {pendingResumeUrl ? (
                <p className="text-sm text-green-700">New resume uploaded ✓</p>
              ) : teacherProfile.resume ? (
                <p className="text-sm text-zinc-500">Current resume on file.</p>
              ) : null}
              <UploadButton
                endpoint="resumeUploader"
                onClientUploadComplete={(res) => {
                  const url = res?.[0]?.ufsUrl;
                  if (url) setPendingResumeUrl(url);
                }}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" form="experience-form" size="sm">
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setPendingResumeUrl(null);
                  setEditingExperience(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            {teacherProfile.workExp && (
              <p className="mb-3 whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                {teacherProfile.workExp}
              </p>
            )}
            {teacherProfile.resume ? (
              <a
                href={teacherProfile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-sm font-medium text-black underline underline-offset-4"
              >
                View resume
              </a>
            ) : (
              !teacherProfile.workExp && (
                <p className="text-sm text-zinc-400">
                  No resume or experience listed yet.
                </p>
              )
            )}
          </>
        )}
      </SectionCard>
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-black">Reviews</h2>
        <p className="text-sm text-zinc-400">No reviews yet.</p>
      </section>
    </>
  );
}
