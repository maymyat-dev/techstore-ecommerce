"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import { SettingCard } from "./settings-card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { twoFactorToggler } from "@/server/actions/settings";
import { cn } from "@/lib/utils";

type TwoFactorProps = {
  isTwoFactorEnabled: boolean;
};

const TwoFactorAuthentication = ({
  isTwoFactorEnabled,
}: TwoFactorProps) => {
  const { update } = useSession();
  const router = useRouter();

  const [isEnabled, setIsEnabled] = useState(isTwoFactorEnabled);
  const [isSyncing, setIsSyncing] = useState(false);

  const { execute, status } = useAction(twoFactorToggler, {
    onSuccess: async ({ data, input }) => {
      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (data?.success) {
        setIsEnabled(input.isTwoFactorEnabled);
        setIsSyncing(true);

        try {
          const updatedSession = await update({});

          if (!updatedSession) {
            throw new Error("Session update failed");
          }

          toast.success(data.success);
        } catch {
          toast.warning(
            "Security settings saved, but session refresh failed.",
          );
        } finally {
          router.refresh();
          setIsSyncing(false);
        }
      }
    },

    onError: () => {
      toast.error("Failed to update security settings");
    },
  });

  const isSaving = status === "executing";
  const isBusy = isSaving || isSyncing;

  const handleToggle = (checked: boolean) => {
    if (isBusy) return;

    execute({
      isTwoFactorEnabled: checked,
    });
  };

  return (
    <SettingCard>
      <div
        className="flex items-start justify-between gap-4"
        aria-busy={isBusy}
      >
        <div className="space-y-2">
          <Label
            htmlFor="two-factor-switch"
            className="text-base font-semibold tracking-tight"
          >
            Two-Factor Authentication
          </Label>

          <p
            id="two-factor-description"
            className="text-sm leading-relaxed text-muted-foreground"
          >
            Add an extra layer of protection to your account
            by requiring a verification code when logging in.
          </p>

          <Badge
            variant={isEnabled ? "default" : "secondary"}
            className={cn(
              "rounded-full px-2 py-1 text-xs font-medium",
              isEnabled
                ? "bg-green-700 text-white"
                : "bg-muted text-muted-foreground",
            )}
          >
            {isEnabled ? "Enabled" : "Disabled"}
          </Badge>
        </div>

        <Switch
          id="two-factor-switch"
          checked={isEnabled}
          disabled={isBusy}
          onCheckedChange={handleToggle}
          aria-describedby="two-factor-description"
          className="min-h-6 min-w-10 shrink-0"
        />
      </div>

      <span role="status" className="sr-only">
        {isSaving
          ? "Saving security settings"
          : isSyncing
            ? "Updating account information"
            : ""}
      </span>
    </SettingCard>
  );
};

export default TwoFactorAuthentication;