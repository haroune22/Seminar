import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function RedirectIfLoggedIn() {
  const session = await auth();

  if (session?.user.id || session?.user.role) {
    redirect(`/`);
  }

  return null;
}
