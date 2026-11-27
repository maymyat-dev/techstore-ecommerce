"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { UploadButton } from "@/app/api/uploadthing/uploadthing";
import { useAction } from "next-safe-action/hooks";
import { profileUpdateImage } from "@/server/actions/settings";
import { toast } from "sonner";

type AvatarUploadFormProps = {
  image: string | null;
  name: string;
};

const AvatarUploadForm = ({ image, name }: AvatarUploadFormProps) => {
  const { update } = useSession();
  const router = useRouter();

  const [avatarUrl, setAvatarUrl] = useState(image ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState("");

  const handleError = (message: string) => {
    setError(message);
    toast.error(message);
  };

  const { execute, status } = useAction(profileUpdateImage, {
    onSuccess: async ({ data }) => {
      if (data?.error) {
        handleError(data.error);
        return;
      }

      if (data?.success) {
        setAvatarUrl(data.image ?? "");
        setError("");
        setIsSyncing(true);

        try {
          const updatedSession = await update({});

          if (!updatedSession) {
            throw new Error("Session update failed");
          }

          router.refresh();

          toast.success(data.success);
        } catch {
          toast.warning(
            "Profile image saved, but session refresh failed.",
          );
        } finally {
          setIsSyncing(false);
        }
      }
    },

    onError: () => {
      handleError("Failed to update profile image");
    },
  });

  const isSaving = status === "executing";
  const isBusy = isUploading || isSaving || isSyncing;

  const initials = (name || "U").slice(0, 2).toUpperCase();

  return (
    <div className="flex flex-col items-center gap-4">
      <Avatar className="h-14 w-14">
        <AvatarImage
          src={avatarUrl || undefined}
          alt={name ? `${name}'s profile picture` : "Profile picture"}
        />

        <AvatarFallback className="bg-primary font-bold text-primary-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col items-center gap-2">
        <UploadButton
          endpoint="imageUploader"
          disabled={isBusy}
          className="
            ut-button:bg-primary
            ut-button:text-primary-foreground
            hover:ut-button:bg-primary/90
            ut-button:ring-primary
            ut-allowed-content:text-muted-foreground
          "
          onUploadBegin={() => {
            setError("");
            setIsUploading(true);
          }}
          onUploadError={(error) => {
            setIsUploading(false);
            handleError(error.message);
          }}
          onClientUploadComplete={(res) => {
            const imageUrl = res?.[0]?.serverData?.ufsUrl;

            setIsUploading(false);

            if (!imageUrl) {
              handleError("No image was uploaded");
              return;
            }

            execute({ image: imageUrl });
          }}
          content={{
            button({ ready }) {
              if (isSyncing) return "Updating...";
              if (isSaving) return "Saving...";
              if (isUploading) return "Uploading...";

              return ready
                ? "Upload Avatar"
                : "Loading Uploader...";
            },
          }}
        />

        <span role="status" className="sr-only">
          {isUploading
            ? "Uploading profile image"
            : isSaving
              ? "Saving profile image"
              : isSyncing
                ? "Updating account information"
                : ""}
        </span>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default AvatarUploadForm;