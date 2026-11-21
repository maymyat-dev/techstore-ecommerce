"use server";

import { db } from "@/server";
import { auth } from "@/server/auth";
import { count, eq, desc, sum, inArray, max, and, gt } from "drizzle-orm";
import { orders, users } from "@/server/schema";

export const getCustomers = async (page: number = 1, limit: number = 10) => {

  const session = await auth();
  const isAdmin = session?.user.role === "admin";
  if (!isAdmin) {
    return { error: "Unauthorized" };
  }

  const offset = (page - 1) * limit;
  const filterCondition = eq(users.role, "user");

  const totalCustomer = await db
    .select({ value: count() })
    .from(users)
    .where(filterCondition);

  const totalCount = totalCustomer[0].value;
  const totalPages = Math.ceil(totalCount / limit);


  const Customers = await db.query.users.findMany({
    where: filterCondition,
    limit: limit,
    offset: offset,
    orderBy: [desc(users.id)],
    columns: {
      id: true,
      name: true,
      email: true,
      image: true,
      customerID: true,
    },
  });
    
    
    const customerIds = Customers.map((customer) => customer.id);
    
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
     .where(
       and(inArray(orders.userID, customerIds))
     )
     .groupBy(orders.userID);

    

   const statsMap = new Map(orderStats.map((stat) => [stat.userId, stat]));

    const customersWithStats = Customers.map((customer) => {
       
        const stats = statsMap.get(customer.id);
        
        const lastOrderDate = stats?.lastOrderDate ? new Date(stats.lastOrderDate) : null;

        const status = lastOrderDate && lastOrderDate >= thirtyDayAgo ? "Active" : "Inactive";

     return {
       ...customer,
       totalOrders: stats?.totalOrders ?? 0,
         totalSpend: Number(stats?.totalSpend ?? 0),
         lastOrderDate: stats?.lastOrderDate ?? null,
         status
     };
   });

    return {
      Customers: customersWithStats,
      totalPages,
        currentPage: page,
      
    };
};
