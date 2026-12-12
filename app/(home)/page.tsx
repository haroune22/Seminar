import { getTeacherDirectory } from "@/actions/teacherAction";
// import { TeacherCard } from "@/components/TeacherCard";
// import { TeacherFilters } from "@/components/TeacherFilters";
// import { TeacherPagination } from "@/components/TeacherPagination";

const Home = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) => {
  const params = await searchParams;
  const { teachers, totalPages, currentPage } =
    await getTeacherDirectory(params);

  return (
    <main className="min-h-screen bg-sky-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-black sm:text-4xl">
            tutors that help you develop professionally
          </h1>
          <p className="mt-2 text-zinc-600">
            Find a teacher, see their rates, and get started.
          </p>
        </div>

        {/* <TeacherFilters /> */}

        {teachers.length === 0 ? (
          <p className="py-16 text-center text-zinc-400">
            No teachers match your search.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => (
              <h1 key={teacher.userId}> {teacher?.username}</h1>
              // <TeacherCard key={teacher.userId} {...teacher} />
            ))}
          </div>
        )}

        {/* <TeacherPagination
          currentPage={currentPage}
          totalPages={totalPages}
          searchParams={params}
        /> */}
      </div>
    </main>
  );
};

export default Home;
