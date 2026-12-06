import { notFound } from "next/navigation";
import { getCurrentUser, getUserById } from "@/actions/user";
import { db } from "@/drizzle/db";
import { FollowButton } from "@/components/FollowButton";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const ProfilePage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const [viewer, profileUser] = await Promise.all([
    getCurrentUser(),
    getUserById(id),
  ]);

  if (!profileUser) notFound();

  const isOwnProfile = viewer?.id === profileUser.id;
  const isTeacher = profileUser.role === "Teacher";

  const [alreadyFollowing, teacherProfile] = await Promise.all([
    viewer?.role === "Student" && isTeacher
      ? db.query.followsTable
          .findFirst({
            where: { followerId: viewer.id, followingId: profileUser.id },
          })
          .then(Boolean)
      : Promise.resolve(false),
    isTeacher
      ? db.query.teacherTable.findFirst({ where: { userId: profileUser.id } })
      : Promise.resolve(null),
  ]);

  // console.log(teacherProfile);
  return (
    <main className="min-h-screen bg-sky-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start">
          <Avatar className="h-28 w-28 shrink-0 border-2 border-zinc-200">
            <AvatarImage
              src={profileUser.profilePic ?? ""}
              alt={profileUser.username}
            />
            <AvatarFallback className="bg-zinc-100 text-3xl font-semibold text-zinc-600">
              {profileUser.username?.charAt(0).toUpperCase() ?? "?"}
            </AvatarFallback>
            <AvatarBadge className="h-5 w-5 border-2 border-white bg-green-500" />
          </Avatar>

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-black">
                {profileUser.username}
              </h1>
              <span className="rounded-full bg-black px-3 py-1 text-xs font-medium text-white">
                {profileUser.role}
              </span>
              {isTeacher && teacherProfile && (
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700">
                  {teacherProfile.subject}
                </span>
              )}
            </div>

            {profileUser.bio && (
              <p className="max-w-xl text-sm leading-relaxed text-zinc-600">
                {profileUser.bio}
              </p>
            )}

            {isTeacher && (
              <p className="text-sm text-zinc-400">⭐ — no ratings yet</p>
            )}
          </div>

          {!isOwnProfile && isTeacher && viewer?.role === "Student" && (
            <FollowButton
              teacherId={profileUser.id}
              initiallyFollowing={alreadyFollowing}
            />
          )}
        </div>

        {isTeacher && !teacherProfile && isOwnProfile && (
          <div className="rounded-xl border border-dashed border-sky-300 bg-sky-50 p-6 text-center">
            <p className="text-sm text-zinc-600">
              Your profile isn&apos;t complete yet. Students won&apos;t see your
              subject or price until you finish it.
            </p>
            <a
              href="/complete-profile"
              className="mt-2 inline-block text-sm font-medium text-black underline underline-offset-4"
            >
              Complete your profile
            </a>
          </div>
        )}

        {isTeacher && teacherProfile && (
          <>
            <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-black">
                Introduction
              </h2>
              {teacherProfile.video ? (
                <video
                  controls
                  className="aspect-video w-full rounded-lg bg-black"
                >
                  <source src={teacherProfile.video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-lg bg-zinc-100 text-sm text-zinc-400">
                  No intro video yet
                </div>
              )}
            </section>

            <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-black">
                What I teach
              </h2>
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
            </section>

            <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold text-black">
                Book a session
              </h2>
              <p className="text-sm text-zinc-400">
                Scheduling UI goes here once sessions are built.
              </p>
            </section>

            <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold text-black">
                Experience
              </h2>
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
            </section>

            <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold text-black">Reviews</h2>
              <p className="text-sm text-zinc-400">No reviews yet.</p>
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default ProfilePage;
