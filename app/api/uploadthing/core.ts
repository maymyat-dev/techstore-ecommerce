import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/server/auth";

const f = createUploadthing();

export const ourFileRouter = {
  // Profile avatar uploader
  imageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const session = await auth();

      if (!session?.user?.id) {
        throw new UploadThingError("Unauthorized");
      }

      return {
        userId: session.user.id,
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Avatar upload completed:", file.ufsUrl);

      return {
        ufsUrl: file.ufsUrl,
        name: file.name,
        size: file.size,
        key: file.key,
      };
    }),

  // Product variant image uploader
  variantImageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 10,
    },
  })
    .middleware(async () => {
      const session = await auth();

      if (!session?.user?.id) {
        throw new UploadThingError("Unauthorized");
      }

      if (session.user.role !== "admin") {
        throw new UploadThingError("Forbidden");
      }

      return {
        userId: session.user.id,
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Variant upload completed:", file.ufsUrl);

      return {
        ufsUrl: file.ufsUrl,
        name: file.name,
        size: file.size,
        key: file.key,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
