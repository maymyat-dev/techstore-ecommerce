import Stripe from "stripe";
import { db } from "@/server";
import { orders } from "@/server/schema";
import { and, eq } from "drizzle-orm";
import { pusherServer } from "@/server/pusher";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return Response.json(
      { error: "Missing Stripe signature" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (error) {
    console.error("Stripe signature verification failed", error);

    return Response.json(
      { error: "Invalid Stripe signature" },
      { status: 400 },
    );
  }

if (event.type === "payment_intent.succeeded") {
  const paymentIntent = event.data.object;

  console.log("Payment succeeded:", paymentIntent.id);

  try {
    const [updatedOrder] = await db
      .update(orders)
      .set({
        paymentStatus: "paid",
      })
      .where(
        and(
          eq(orders.paymentIntentId, paymentIntent.id),
          eq(orders.paymentStatus, "pending"),
        ),
      )
      .returning({
        id: orders.id,
        total: orders.total,
      });

    console.log("Updated order:", updatedOrder);

    if (updatedOrder) {
      try {
        await pusherServer.trigger("private-admin", "new-order", {
          orderId: updatedOrder.id,
          total: updatedOrder.total,
          message: "New order received",
        });

        console.log("Pusher event sent successfully");
      } catch (error) {
        console.error("Pusher notification failed", error);
      }
    }
  } catch (error) {
    console.error("Order processing failed", error);

    return Response.json({ error: "Order processing failed" }, { status: 500 });
  }
}

return Response.json({ received: true });

}
