import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/user";
import { CompleteProfileForm } from "@/components/CompleteProfileForm";

export default async function CompleteProfilePage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "Teacher") {
    redirect("/");
  }

  return <CompleteProfileForm userId={user.id} />;
}
