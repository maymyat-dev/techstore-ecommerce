"use client";

import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { Button } from "../ui/button";
import { useRef, useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { processPayment } from "@/server/actions/payment";
import { ArrowLeft } from "lucide-react";

type PaymentFormProps = {
  totalPrice: number;
};

const PaymentForm = ({ totalPrice }: PaymentFormProps) => {
  const cart = useCartStore((state) => state.cart);
  const setCartPosition = useCartStore((state) => state.setCartPosition);
  const clearCart = useCartStore((state) => state.clearCart);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const checkoutIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  const stripe = useStripe();
  const elements = useElements();

  const onSubmitHandler = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (!stripe || !elements || submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setErrorMsg("");

    try {
      const { error: submitError } = await elements.submit();

      if (submitError) {
        setErrorMsg(submitError.message || "Something went wrong");
        return;
      }

      checkoutIdRef.current ??= crypto.randomUUID();

      const { data } = await processPayment({
        checkoutId: checkoutIdRef.current,
        amount: Math.round(totalPrice * 100),
        currency: "usd",
        cart: cart.map((cartItem) => ({
          quantity: cartItem.variant.quantity,
          productId: cartItem.id,
          title: cartItem.name,
          price: Number(cartItem.price),
          image: cartItem.image,
          variantId: cartItem.variant.variantId,
        })),
      });

      if (data?.error) {
        setErrorMsg(data.error);
        return;
      }

      if (!data?.success?.clientSecret) {
        setErrorMsg("Unable to initialize payment");
        return;
      }

      const paymentResponse = await stripe.confirmPayment({
        elements,
        clientSecret: data.success.clientSecret,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}/stripe-redirect`,
          receipt_email: data.success.user_email ?? undefined,
        },
      });

      if (paymentResponse.error) {
        setErrorMsg(
          paymentResponse.error.message || "Payment failed",
        );
        return;
      }

      if (paymentResponse.paymentIntent?.status === "succeeded") {
        checkoutIdRef.current = null;
        clearCart();
        setCartPosition("Success");
        return;
      }

      setErrorMsg(
        "Payment has not completed yet. Please check your payment status.",
      );
    } catch (error) {
      console.error("Payment error:", error);
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmitHandler} aria-busy={loading}>
      <PaymentElement />

      {errorMsg && (
        <p
          role="alert"
          className="mt-3 text-sm text-destructive"
        >
          {errorMsg}
        </p>
      )}

      <div className="mt-5 flex justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setCartPosition("Order")}
          disabled={loading}
          className="w-[100px]"
        >
          <ArrowLeft
            className="mr-2 size-4"
            aria-hidden="true"
          />
          Back
        </Button>

        <Button
          type="submit"
          className="flex-1"
          disabled={loading || !stripe || !elements}
        >
          {loading ? "Processing..." : "Pay"}
        </Button>
      </div>
    </form>
  );
};

export default PaymentForm;