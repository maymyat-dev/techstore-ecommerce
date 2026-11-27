import ChangePassword from "@/components/settings/change-password";
import ProfileCard from "@/components/settings/profile-card";
import { SettingCard } from "@/components/settings/settings-card";
import TwoFactorAuthentication from "@/components/settings/two-factor";
import { auth } from "@/server/auth";
import { db } from "@/server";
import { users } from "@/server/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

const SettingsPage = async () => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/");
  }

  const [user] = await db
    .select({
      name: users.name,
      email: users.email,
      image: users.image,
      isTwoFactorEnabled: users.isTwoFactorEnabled,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    redirect("/");
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Settings</h1>

      <p className="mb-5 text-sm text-muted-foreground">
        Manage your account settings
      </p>

      <SettingCard>
        <div className="mt-5">
          <section className="mb-5 justify-between md:flex">
            <div className="mb-5 w-full md:w-1/3">
              <h2 className="font-bold">Profile</h2>
              <p className="text-sm text-muted-foreground">
                This information will be displayed publicly.
              </p>
            </div>

            <div className="w-full md:w-2/3">
              <ProfileCard
                name={user.name ?? ""}
                email={user.email ?? ""}
                image={user.image}
              />
            </div>
          </section>

          {!session.user.isOauth && user.email && (
            <section className="justify-between md:flex">
              <div className="mb-5 w-full md:w-1/3">
                <h2 className="font-bold">Security</h2>
                <p className="text-sm text-muted-foreground">
                  Manage your account security settings.
                </p>
              </div>

              <div className="w-full md:w-2/3">
                <div className="mb-5">
                  <ChangePassword email={user.email} />
                </div>

                <TwoFactorAuthentication
  isTwoFactorEnabled={user.isTwoFactorEnabled ?? false}
  email={user.email}
/>
              </div>
            </section>
          )}
        </div>
      </SettingCard>
    </>
  );
};

export default SettingsPage;