import Link from "next/link";
import { Play, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";

type TeacherCardProps = {
  userId: string;
  username: string;
  profilePic: string | null;
  bio: string | null;
  subject: string;
  price30: string;
  price60: string;
  video?: string | null;
  // --- fake data for now ---
  rating?: number;
  reviewCount?: number;
  studentsCount?: number;
  lessonsCount?: number;
  isProfessional?: boolean;
};

export function TeacherCard({
  userId,
  username,
  profilePic,
  bio,
  subject,
  price30,
  price60,
  video,
  rating = 5.0,
  reviewCount = 0,
  studentsCount = 0,
  lessonsCount = 0,
  isProfessional = false,
}: TeacherCardProps) {
  return (
    <Link
      href={`/profile/${userId}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
        {profilePic ? (
          <Image
            src={profilePic}
            alt={username}
            sizes="()"
            loading="eager"
            fill
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-5xl font-semibold text-zinc-300">
            {username.charAt(0).toUpperCase()}
          </div>
        )}

        {video && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 transition-opacity group-hover:opacity-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90">
              <Play className="h-5 w-5 fill-black text-black" />
            </div>
          </div>
        )}

        {isProfessional && (
          <span className="absolute left-3 top-3 rounded-full bg-black px-2.5 py-1 text-xs font-medium text-white">
            Professional teacher
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-black">{username}</p>
            <span className="mt-0.5 inline-block rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700">
              {subject}
            </span>
          </div>

          <Avatar className="h-9 w-9 shrink-0 border border-zinc-200">
            <AvatarImage src={profilePic ?? undefined} alt={username} />
            <AvatarFallback className="bg-zinc-100 text-xs font-semibold text-zinc-600">
              {username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Rating + stats row — placeholder data until reviews/bookings exist */}
        <div className="flex items-center gap-3 text-sm text-zinc-600">
          <span className="flex items-center gap-1 font-medium text-black">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {rating.toFixed(1)}
          </span>
          <span className="text-zinc-400">·</span>
          <span>{reviewCount} reviews</span>
          <span className="text-zinc-400">·</span>
          <span>{studentsCount} students</span>
        </div>

        {bio ? (
          <p className="line-clamp-2 text-sm text-zinc-600">{bio}</p>
        ) : (
          <p className="line-clamp-2 text-sm italic text-zinc-400">
            No bio yet.
          </p>
        )}

        {lessonsCount > 0 && (
          <p className="text-xs text-zinc-400">
            {lessonsCount}+ lessons taught
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3">
          <div>
            <p className="text-xs text-zinc-500">30 min from</p>
            <p className="font-semibold text-black">${price30}</p>
          </div>
          <span className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors  bg-blue-700 cursor-pointer group-hover:bg-blue-600">
            Book trial
          </span>
        </div>
      </div>
    </Link>
  );
}
