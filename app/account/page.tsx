import type { Metadata } from "next";
import { AccountView } from "@/components/auth/AccountView";

export const metadata: Metadata = {
  title: "Account",
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight text-foreground">
        Account
      </h1>
      <p className="mt-3 max-w-md text-muted">
        Manage your Bite session and view your account profile.
      </p>
      <div className="mt-10">
        <AccountView />
      </div>
    </div>
  );
}
