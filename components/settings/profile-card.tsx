"use client";

import { useState } from "react";
import { SettingCard } from "./settings-card";
import { UserRoundPen } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "../ui/button";
import useMediaQuery from "@/hooks/useMediaQuery";
import ProfileForm from "./profile-form";
import AvatarUploadForm from "./avatar-upload-form";

type ProfileCardProps = {
  name: string;
  email: string;
  image: string | null;
};

const ProfileCard = ({
  name,
  email,
  image,
}: ProfileCardProps) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = () => {
    setIsOpen(false);
  };

  const editButton = (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Edit profile"
      className="h-10 w-10 shrink-0"
    >
      <UserRoundPen
        className="h-5 w-5"
        aria-hidden="true"
      />
    </Button>
  );

  return (
    <SettingCard>
      <div className="flex items-start justify-between gap-2 rounded-2xl">
        <div className="min-w-0 md:flex md:gap-2">
          <AvatarUploadForm
            name={name}
            image={image}
          />

          <div className="mt-2 min-w-0 md:mt-0">
            <h3 className="break-words text-lg font-semibold">
              {name}
            </h3>

            <p className="break-all text-sm text-muted-foreground">
              {email}
            </p>
          </div>
        </div>

        {isDesktop ? (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              {editButton}
            </DialogTrigger>

            <DialogContent>
              <DialogHeader className="items-center">
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>
                  This will be your public display name.
                </DialogDescription>
              </DialogHeader>

              <ProfileForm
                name={name}
                email={email}
                setIsOpen={handleClose}
              />

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ) : (
          <Drawer open={isOpen} onOpenChange={setIsOpen}>
            <DrawerTrigger asChild>
              {editButton}
            </DrawerTrigger>

            <DrawerContent>
              <DrawerHeader className="items-center">
                <DrawerTitle>Edit Profile</DrawerTitle>
                <DrawerDescription>
                  This will be your public display name.
                </DrawerDescription>
              </DrawerHeader>

              <div className="p-4">
                <ProfileForm
                  name={name}
                  email={email}
                  setIsOpen={handleClose}
                />
              </div>

              <DrawerFooter className="pt-0">
                <DrawerClose asChild>
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        )}
      </div>
    </SettingCard>
  );
};

export default ProfileCard;