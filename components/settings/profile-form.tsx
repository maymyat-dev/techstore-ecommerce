"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useForm } from "react-hook-form";
import z from "zod";
import { toast } from "sonner";

import { settingsSchema } from "@/types/settings-schema";
import { updateDisplayName } from "@/server/actions/settings";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type ProfileFormProps = {
  name: string;
  setIsOpen: () => void;
};

type ProfileFormValues = z.infer<typeof settingsSchema>;

const ProfileForm = ({ name, setIsOpen }: ProfileFormProps) => {
  const { update } = useSession();
  const router = useRouter();

  const [isSyncing, setIsSyncing] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name,
    },
  });

  const { execute, status } = useAction(updateDisplayName, {
    onSuccess: async ({ data, input }) => {
      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (data?.success) {
        setIsSyncing(true);

        try {
          const updatedSession = await update({});

          if (!updatedSession) {
            throw new Error("Session update failed");
          }

          toast.success(data.success);
        } catch {
          toast.warning(
            "Name saved, but session refresh failed.",
          );
        } finally {
          form.reset({
            name: input.name.trim(),
          });

          router.refresh();
          setIsSyncing(false);
          setIsOpen();
        }
      }
    },

    onError: () => {
      toast.error("Failed to update display name");
    },
  });

  const isSaving = status === "executing";
  const isBusy = isSaving || isSyncing;

  function onSubmit(values: ProfileFormValues) {
    execute(values);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        aria-busy={isBusy}
        className="space-y-5"
      >
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Display Name</FormLabel>

              <FormControl>
                <Input
                  {...field}
                  placeholder="Enter your display name"
                  autoComplete="nickname"
                  disabled={isBusy}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={isBusy || !form.formState.isDirty}
        >
          {isSyncing
            ? "Updating..."
            : isSaving
              ? "Saving..."
              : "Save"}
        </Button>

        <span role="status" className="sr-only">
          {isSyncing
            ? "Updating account information"
            : isSaving
              ? "Saving display name"
              : ""}
        </span>
      </form>
    </Form>
  );
};

export default ProfileForm;