import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { NavLinks } from "./NavLinks";
import { NavbarUser } from "./NavbarUser";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "./ui/separator";

const Navbar = () => {
  return (
    <div className="w-full flex items-center px-4 sm:px-8 justify-between h-20 border-b border-blue-300/40">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {/* Mobile menu trigger */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle>
                <Image
                  src="/seminar-logo.png"
                  alt="Seminar logo"
                  width={230}
                  height={200}
                  priority
                  className="h-full w-40 object-cover"
                />
                <Separator />
              </SheetTitle>
            </SheetHeader>
            <NavLinks className="flex flex-col items-start gap-6 px-4" />
          </SheetContent>
        </Sheet>

        <Link href="/" className="shrink-0 hidden lg:flex">
          <Image
            src="/seminar-logo.png"
            alt="Seminar logo"
            width={230}
            height={150}
            priority
            className=""
          />
        </Link>
      </div>
      <div className="hidden md:flex items-center justify-center gap-6">
        <NavLinks className="flex items-center justify-center gap-6" />
      </div>
      <Suspense
        fallback={
          <div className="h-10 w-10 rounded-full bg-zinc-200 animate-pulse" />
        }
      >
        <NavbarUser />
      </Suspense>
    </div>
  );
};

export default Navbar;
