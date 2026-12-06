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
import { ProfileHeader } from "@/components/ProfileHeader";
import { TeacherProfileSections } from "@/components/TeacherProfileSections";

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
        <ProfileHeader
          user={profileUser}
          subjectBadge={teacherProfile?.subject}
          isOwnProfile={isOwnProfile}
          actionSlot={
            !isOwnProfile && isTeacher && viewer?.role === "Student" ? (
              <FollowButton
                teacherId={profileUser.id}
                initiallyFollowing={alreadyFollowing}
              />
            ) : undefined
          }
          // onSaveBio={() => {}}
          // onSaveAvatar={() => {}}
        />

        {isTeacher && teacherProfile && (
          <TeacherProfileSections
            teacherProfile={teacherProfile}
            isOwnProfile={isOwnProfile}
            // onSaveTeaching={() => {}}
            // onSaveVideo={() => {}}
            // onSaveExperience={() => {}}
          />
        )}
      </div>
    </main>
  );
};

export default ProfilePage;
