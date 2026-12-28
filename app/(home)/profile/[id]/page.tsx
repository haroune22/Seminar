import { notFound } from "next/navigation";
import { getCurrentUser, getUserById } from "@/actions/userAction";
import { db } from "@/drizzle/db";
import { FollowButton } from "@/components/FollowButton";
import { ProfileHeader } from "@/components/ProfileHeader";
import { TeacherProfileSections } from "@/components/TeacherProfileSections";
import {
  updateAvatar,
  updateBio,
  updateExperience,
  updateIntro,
  updateTeachingInfo,
} from "@/actions/teacherProfileAction";
import { getFollowersCount } from "@/actions/followAction";
import TeacherAvailabilityEditor from "@/components/TeacherAvailabilityEditor";
import {
  getTeacherAvailability,
  saveAvailabilityDay,
} from "@/actions/teacherAction";
import { BookSessionDialog } from "@/components/BookingSessionDialog";
import { confirmBooking, getAvailableSlot } from "@/actions/bookingAction";
import { Button } from "@/components/ui/button";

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

  const availability = isTeacher
    ? await getTeacherAvailability(teacherProfile?.id || profileUser.id)
    : [];

  const followersCount = await getFollowersCount(id);
  const availableSlot = await getAvailableSlot(
    "monday",
    teacherProfile?.id || profileUser.id,
  );

  return (
    <main className="min-h-screen bg-sky-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
          <div className="lg:sticky lg:top-10">
            <ProfileHeader
              user={profileUser}
              teacherProfile={teacherProfile}
              followersCount={followersCount?.count || 0}
              isOwnProfile={isOwnProfile}
              actionSlot={
                !isOwnProfile && isTeacher && viewer?.role === "Student" ? (
                  <FollowButton
                    teacherId={profileUser.id}
                    initiallyFollowing={alreadyFollowing}
                  />
                ) : (
                  <Button>not follow</Button>
                )
              }
              onSaveBio={updateBio}
              onSaveAvatar={updateAvatar}
            />
            {!isOwnProfile &&
              isTeacher &&
              teacherProfile &&
              viewer?.role === "Student" &&
              alreadyFollowing && (
                <BookSessionDialog
                  teacherId={teacherProfile.userId}
                  teacherName={profileUser.username}
                  price30={teacherProfile.price30}
                  price60={teacherProfile.price60}
                  availableSlots={availableSlot} // TODO: real server-computed availability minus bookings
                  onConfirmBooking={confirmBooking} // TODO: confirm booking action
                />
              )}
          </div>

          <div className="space-y-6">
            {isTeacher && teacherProfile && (
              <>
                <TeacherProfileSections
                  teacherProfile={teacherProfile}
                  isOwnProfile={isOwnProfile}
                  onSaveTeaching={updateTeachingInfo}
                  onSaveVideo={updateIntro}
                  onSaveExperience={updateExperience}
                />
                <TeacherAvailabilityEditor
                  teacherId={teacherProfile.id}
                  existingAvailability={availability}
                  isOwnProfile={isOwnProfile}
                  onSaveDay={saveAvailabilityDay}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;
