import type { Metadata } from "next";
import { requireAdminPage } from "@/server/auth/guard";
import { PageHeader } from "@/components/admin/page-header";
import { PasswordForm, ProfileForm } from "@/components/admin/forms/profile-forms";

export const metadata: Metadata = { title: "Mon profil" };

export default async function ProfilePage() {
  const user = await requireAdminPage();
  return (
    <>
      <PageHeader title="Mon profil" />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
        <ProfileForm name={user.name} email={user.email} />
        <PasswordForm />
      </div>
    </>
  );
}
