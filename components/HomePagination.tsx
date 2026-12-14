import Link from "next/link";
import { Button } from "@/components/ui/button";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
};

export function HomePagination({
  currentPage,
  totalPages,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams(
      Object.entries(searchParams).filter(([, v]) => v !== undefined) as [
        string,
        string,
      ][],
    );
    params.set("page", String(page));
    return `/?${params.toString()}`;
  };

  return (
    <div className="flex items-center justify-center gap-2">
      <Button asChild variant="outline" size="sm" disabled={currentPage <= 1}>
        <Link
          href={buildHref(currentPage - 1)}
          aria-disabled={currentPage <= 1}
        >
          Previous
        </Link>
      </Button>

      <span className="text-sm text-zinc-500">
        Page {currentPage} of {totalPages}
      </span>

      <Button
        asChild
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
      >
        <Link
          href={buildHref(currentPage + 1)}
          aria-disabled={currentPage >= totalPages}
        >
          Next
        </Link>
      </Button>
    </div>
  );
}
