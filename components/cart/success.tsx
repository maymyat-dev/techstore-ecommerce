"use client";

import { useCallback, useEffect } from "react";
import { Button } from "../ui/button";
import { PartyPopper } from "lucide-react";
import confetti from "canvas-confetti";
import { useRouter } from "next/navigation";

type SuccessProps = {
  onClose: () => void;
};

const Success = ({ onClose }: SuccessProps) => {
  const router = useRouter();

  const handleRedirect = useCallback(
    (path: string) => {
      onClose();
      router.push(path);
    },
    [onClose, router],
  );

  useEffect(() => {
    if (!window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });
    }

    const timer = setTimeout(() => {
      handleRedirect("/dashboard/orders");
    }, 5000);

    return () => clearTimeout(timer);
  }, [handleRedirect]);

  return (
    <div className="animate-fadeIn mx-auto flex max-w-4xl flex-col items-center justify-center text-center">
      <PartyPopper size={100} aria-hidden="true" />

      <h2 className="mt-4 text-3xl font-semibold">
        Payment Successful 🎉
      </h2>

      <p className="text-muted-foreground">
        Thank you for your purchase! Your order is being processed.
        <br />
        You will be redirected to your orders in 5 seconds.
      </p>

      <div className="mt-6 flex gap-3">
        <Button onClick={() => handleRedirect("/dashboard/orders")}>
          View Orders
        </Button>

        <Button
          variant="outline"
          onClick={() => handleRedirect("/")}
        >
          Go Home
        </Button>
      </div>
    </div>
  );
};

export default Success;