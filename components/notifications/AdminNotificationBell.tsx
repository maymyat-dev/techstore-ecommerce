"use client";

import { useEffect, useState } from "react";
import { Bell, ShoppingBag } from "lucide-react";
import { getPusherClient } from "@/lib/pusher-client";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type NewOrderNotification = {
  orderId: number;
  total: number;
  message: string;
};

export default function AdminNotificationBell() {
  const [notifications, setNotifications] = useState<
    NewOrderNotification[]
  >([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
  const pusher = getPusherClient();
  const channel = pusher.subscribe("private-admin");

  const audio = new Audio("/sounds/bellnoti.mp3");
  audio.preload = "auto";
  audio.volume = 0.5;

  const handleNewOrder = (data: NewOrderNotification) => {
    setNotifications((prev) => [data, ...prev]);
    setUnreadCount((prev) => prev + 1);

    audio.currentTime = 0;

    void audio.play().catch((error) => {
      console.warn("Notification sound could not play:", error);
    });
  };

  channel.bind("new-order", handleNewOrder);

  return () => {
    channel.unbind("new-order", handleNewOrder);
    pusher.unsubscribe("private-admin");
    audio.pause();
  };
}, []);

  return (
    <Popover
      onOpenChange={(open: boolean) => {
        if (open) setUnreadCount(0);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications, ${unreadCount} unread`}
        >
          <Bell className="size-5" aria-hidden="true" />

          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red-600 text-xs font-medium text-white"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-0">
        <div className="border-b p-4">
          <h2 className="font-semibold">Notifications</h2>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No notifications yet
            </p>
          ) : (
            <ul className="divide-y">
              {notifications.map((notification) => (
                <li
                  key={notification.orderId}
                  className="flex items-start gap-3 p-4"
                >
                  <div className="rounded-full bg-muted p-2">
                    <ShoppingBag
                      className="size-4"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {notification.message}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Order #{notification.orderId}
                    </p>

                    <p className="text-sm font-medium">
                      ${notification.total.toFixed(2)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}