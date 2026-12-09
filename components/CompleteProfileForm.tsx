"use client";

import Link from "next/link";
import { useState } from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { subjects } from "@/lib/data";

import { UploadButton } from "@/lib/uploadthing";
import {
  completeProfile,
  CompleteProfileState,
} from "@/actions/teacherProfileAction";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="text-sm text-red-600">{messages[0]}</p>;
}

export function CompleteProfileForm({ userId }: { userId: string }) {
  const initialState: CompleteProfileState = {};

  const [state, formAction, pending] = useActionState(
    completeProfile.bind(null, userId),
    initialState,
  );

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // console.log("videoUrl", videoUrl);
  // console.log("resumeUrl", resumeUrl);
  return (
    <main className="min-h-screen bg-sky-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-black">
            Set up your teacher profile
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Students will see this on your public profile. You can always finish
            this later.
          </p>
        </div>

        <form
          action={formAction}
          className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* These carry the uploaded URLs into FormData, since the buttons below don't produce a normal form field on their own */}
          <input type="hidden" name="video" value={videoUrl ?? ""} />
          <input type="hidden" name="resume" value={resumeUrl ?? ""} />

          <div className="space-y-2">
            <Label htmlFor="subject" className="text-black">
              Subject <span className="text-sky-600">*</span>
            </Label>
            <Select name="subject" required>
              <SelectTrigger
                id="subject"
                className="h-12 w-full border-zinc-300 focus:ring-sky-500"
              >
                <SelectValue placeholder="Choose what you teach" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError messages={state.errors?.subject} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price30" className="text-black">
                Price — 30 min <span className="text-sky-600">*</span>
              </Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                  $
                </span>
                <Input
                  id="price30"
                  name="price30"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="10.00"
                  className="h-12 w-full border-zinc-300 pl-7 focus-visible:ring-sky-500"
                  required
                />
              </div>
              <FieldError messages={state.errors?.price30} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price60" className="text-black">
                Price — 60 min <span className="text-sky-600">*</span>
              </Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                  $
                </span>
                <Input
                  id="price60"
                  name="price60"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="18.00"
                  className="h-12 w-full border-zinc-300 pl-7 focus-visible:ring-sky-500"
                  required
                />
              </div>
              <FieldError messages={state.errors?.price60} />
            </div>
          </div>

          <div className="h-px bg-zinc-200" />

          <div className="space-y-2">
            <Label className="text-black">
              Intro video <span className="text-zinc-400">(optional)</span>
            </Label>
            <div className="flex flex-col gap-3 rounded-lg border border-dashed border-sky-300 bg-sky-50/50 px-4 py-6">
              {videoUrl ? (
                <p className="text-sm text-green-700">Video uploaded ✓</p>
              ) : (
                <p className="text-sm text-zinc-500">
                  Upload a short video introducing yourself to students.
                </p>
              )}
              <UploadButton
                endpoint="videoUploader"
                onUploadBegin={() => setUploading(true)}
                onClientUploadComplete={(res) => {
                  setUploading(false);
                  setVideoUrl(res?.[0]?.ufsUrl ?? null);
                }}
                onUploadError={(error) => {
                  setUploading(false);
                  console.error("Video upload failed:", error);
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-black">
              Resume <span className="text-zinc-400">(optional)</span>
            </Label>
            <div className="flex flex-col gap-3 rounded-lg border border-dashed border-sky-300 bg-sky-50/50 px-4 py-6">
              {resumeUrl ? (
                <p className="text-sm text-green-700">Resume uploaded ✓</p>
              ) : (
                <p className="text-sm text-zinc-500">
                  Upload a PDF of your resume or CV.
                </p>
              )}
              <UploadButton
                endpoint="resumeUploader"
                onUploadBegin={() => setUploading(true)}
                onClientUploadComplete={(res) => {
                  setUploading(false);
                  setResumeUrl(res?.[0]?.ufsUrl ?? null);
                }}
                onUploadError={(error) => {
                  setUploading(false);
                  console.error("Resume upload failed:", error);
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workExp" className="text-black">
              Work experience <span className="text-zinc-400">(optional)</span>
            </Label>
            <Textarea
              id="workExp"
              name="workExp"
              placeholder="Share your teaching background, certifications, or relevant experience..."
              className="min-h-32 w-full border-zinc-300 focus-visible:ring-sky-500"
            />
            <FieldError messages={state.errors?.workExp} />
          </div>

          {state.message && (
            <p className="text-sm text-red-600">{state.message}</p>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button
              asChild
              variant="ghost"
              type="button"
              className="text-zinc-500 hover:bg-zinc-100 hover:text-black"
            >
              <Link href="/">Skip for now</Link>
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={pending || uploading}
              className="bg-black text-white hover:bg-zinc-800 sm:px-10"
            >
              {pending
                ? "Saving..."
                : uploading
                  ? "Uploading..."
                  : "Save profile"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
