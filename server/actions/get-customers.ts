"use server";

import { db } from "@/server";
import { requireAdmin } from "@/server/authorization";
import { count, eq, desc, sum, inArray, max } from "drizzle-orm";
import { orders, users } from "@/server/schema";

export const getCustomers = async (page: number = 1, limit: number = 10) => {
  const admin = await requireAdmin();

  if (!admin) {
    return { error: "Unauthorized" };
  }

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return { error: "Invalid pagination parameters" };
  }

  const offset = (page - 1) * limit;
  const filterCondition = eq(users.role, "user");

  const [totalCustomer, customers] = await Promise.all([
    db.select({ value: count() }).from(users).where(filterCondition),

    db.query.users.findMany({
      where: filterCondition,
      limit,
      offset,
      orderBy: [desc(users.id)],
      columns: {
        id: true,
        name: true,
        email: true,
        image: true,
        customerID: true,
      },
    }),
  ]);

  const totalCount = totalCustomer[0].value;
  const totalPages = Math.ceil(totalCount / limit);

  if (customers.length === 0) {
    return {
      Customers: [],
      totalPages,
      currentPage: page,
    };
  }

  const customerIds = customers.map((customer) => customer.id);

  const thirtyDayAgo = new Date();
  thirtyDayAgo.setDate(thirtyDayAgo.getDate() - 30);

  const orderStats = await db
    .select({
      userId: orders.userID,
      totalOrders: count(orders.id),
      totalSpend: sum(orders.total),
      lastOrderDate: max(orders.created),
    })
    .from(orders)
    .where(inArray(orders.userID, customerIds))
    .groupBy(orders.userID);

  const statsMap = new Map(orderStats.map((stat) => [stat.userId, stat]));

  const customersWithStats = customers.map((customer) => {
    const stats = statsMap.get(customer.id);

    const lastOrderDate = stats?.lastOrderDate
      ? new Date(stats.lastOrderDate)
      : null;

    const status =
      lastOrderDate && lastOrderDate >= thirtyDayAgo ? "Active" : "Inactive";

    return {
      ...customer,
      totalOrders: stats?.totalOrders ?? 0,
      totalSpend: Number(stats?.totalSpend ?? 0),
      lastOrderDate: stats?.lastOrderDate ?? null,
      status,
    };
  });

  return {
    Customers: customersWithStats,
    totalPages,
    currentPage: page,
  };
};
