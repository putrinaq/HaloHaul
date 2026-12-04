"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const t = useT();
  return (
    <Button
      variant="outline"
      size="lg"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      {t("Sign out", "Log keluar")}
    </Button>
  );
}
