"use server";

import { db } from "@/server";
import { orders, products, users } from "@/server/schema";
import { requireAdmin } from "@/server/authorization";
import { eq, count, and, gte, lt } from "drizzle-orm";
import { format, startOfDay, subDays, addDays } from "date-fns";
import { unstable_noStore as noStore } from "next/cache";

export const analytics = async () => {
  noStore();

  try {
    const admin = await requireAdmin();

    if (!admin) return null;

    const [pending, completed, customers, productCount] = await Promise.all([
      db
        .select({ value: count() })
        .from(orders)
        .where(eq(orders.status, "pending")),

      db
        .select({ value: count() })
        .from(orders)
        .where(eq(orders.status, "completed")),

      db.select({ value: count() }).from(users),

      db.select({ value: count() }).from(products),
    ]);

    return {
      pendingOrders: pending[0].value,
      completedOrders: completed[0].value,
      totalUsers: customers[0].value,
      productCount: productCount[0].value,
    };
  } catch (error) {
    console.error("Analytics Error:", error);
    return null;
  }
};

export const weeklyAnalytics = async () => {
  noStore();

  try {
    const admin = await requireAdmin();

    if (!admin) return null;

    const today = startOfDay(new Date());
    const startDate = subDays(today, 6);
    const endDate = addDays(today, 1);

    const orderData = await db
      .select({
        created: orders.created,
      })
      .from(orders)
      .where(and(gte(orders.created, startDate), lt(orders.created, endDate)));

    const orderMap = new Map<string, number>();

    for (const order of orderData) {
      if (!order.created) continue;

      const day = format(new Date(order.created), "yyyy-MM-dd");

      orderMap.set(day, (orderMap.get(day) ?? 0) + 1);
    }

    return Array.from({ length: 7 }, (_, index) => {
      const day = format(addDays(startDate, index), "yyyy-MM-dd");

      return {
        day,
        count: orderMap.get(day) ?? 0,
      };
    });
  } catch (error) {
    console.error("Weekly Analytics Error:", error);
    return null;
  }
};
