import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { auth } from "@/server/auth";
import { redirect } from "next/navigation";
import Image from "next/image";

import formatCurrency from "@/lib/formatCurrency";
import formatDate from "@/lib/formatDate";

import { getOrders } from "@/server/actions/get-orders";
import CommonPagination from "@/components/products/common-pagination";
import UpdateOrderStatus from "@/components/orders/update-order-status";
import OrderStatusBadge from "@/components/orders/status-order-badge";
import type { OrderStatus } from "@/types/order-enum-schema";
import PaymentStatusBadge from "@/components/orders/payment-status-badge";

type OrdersPageProps = {
  searchParams: {
    page?: string;
  };
};

const OrdersPage = async ({ searchParams }: OrdersPageProps) => {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const isAdmin = session.user.role === "admin";

  const requestedPage = Number(searchParams.page);

  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const result = await getOrders(page, 10);

  if ("error" in result) {
    return (
      <Card>
        <CardContent className="p-6">
          <p role="alert" className="text-sm text-destructive">
            Unable to load orders. Please try again later.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { customerOrders, totalPages, currentPage } = result;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isAdmin ? "Order Management" : "My Orders"}</CardTitle>

        <CardDescription>
          {isAdmin
            ? "Manage customer orders and update order statuses."
            : "View your orders and track their statuses."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <Table>
          <TableCaption>
            {isAdmin
              ? "A list of customer orders."
              : "A list of your recent orders."}
          </TableCaption>

          <TableHeader>
            <TableRow>
              <TableHead scope="col">Order ID</TableHead>
              <TableHead scope="col">Total</TableHead>
              <TableHead scope="col">Ordered On</TableHead>
              <TableHead scope="col">Payment Status</TableHead>
              <TableHead scope="col">Order Status</TableHead>
              <TableHead scope="col" className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {customerOrders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-32 text-center text-muted-foreground"
                >
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              customerOrders.map((order) => {
                const isPaid = order.paymentStatus === "paid";
                const orderStatus = order.status as OrderStatus;

                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.id}</TableCell>

                    <TableCell className="whitespace-nowrap">
                      {formatCurrency(order.total)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      {formatDate(order.created)}
                    </TableCell>

                    <TableCell>
                      <PaymentStatusBadge
                        status={isPaid ? "paid" : "pending"}
                      />
                    </TableCell>

                    <TableCell>
                      {isAdmin && isPaid ? (
                        <UpdateOrderStatus
                          orderId={order.id}
                          currentStatus={orderStatus}
                        />
                      ) : (
                        <OrderStatusBadge status={orderStatus} />
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            aria-label={`View details of order ${order.id}`}
                          >
                            View Details
                          </Button>
                        </DialogTrigger>

                        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
                          <DialogHeader>
                            <DialogTitle className="text-xl">
                              Order #{order.id} Details
                            </DialogTitle>

                            <DialogDescription>
                              View order information and purchased products.
                            </DialogDescription>
                          </DialogHeader>

                          <div className="grid grid-cols-2 gap-4 rounded-xl border bg-muted/40 p-4">
                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground">
                                Order ID
                              </p>
                              <p className="text-sm font-semibold">
                                #{order.id}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground">
                                Ordered On
                              </p>
                              <p className="text-sm font-medium">
                                {formatDate(order.created)}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground">
                                Payment Status
                              </p>
                              <PaymentStatusBadge
                                status={isPaid ? "paid" : "pending"}
                              />
                            </div>

                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground">
                                Order Status
                              </p>
                              <OrderStatusBadge status={orderStatus} />
                            </div>
                          </div>

                          <section className="space-y-4">
                            <h3 className="text-sm font-semibold">
                              Order Items ({order.orderProduct.length})
                            </h3>

                            <ul className="divide-y divide-border">
                              {order.orderProduct.map(
                                ({ product, productVariants, quantity }) => (
                                  <li
                                    key={`${product.id}-${productVariants?.id ?? "default"}`}
                                    className="flex items-start gap-4 py-4"
                                  >
                                    <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border bg-muted/30 sm:size-20">
                                      <Image
                                        src={
                                          productVariants?.variantImages[0]
                                            ?.image_url ||
                                          "/images/placeholder-product.png"
                                        }
                                        alt=""
                                        width={80}
                                        height={80}
                                        className="size-full rounded-xl object-contain p-2"
                                      />
                                    </div>

                                    <div className="min-w-0 flex-1 space-y-2">
                                      <h4 className="wrap-break-word text-sm font-semibold">
                                        {product.title}
                                      </h4>

                                      {productVariants && (
                                        <div className="flex items-center gap-2">
                                          <span
                                            aria-hidden="true"
                                            className="size-3.5 shrink-0 rounded-full border border-border"
                                            style={{
                                              backgroundColor:
                                                productVariants.color,
                                            }}
                                          />

                                          <span className="text-xs capitalize text-muted-foreground">
                                            {productVariants.colorName}
                                          </span>
                                        </div>
                                      )}

                                      <p className="text-xs text-muted-foreground">
                                        Qty: {quantity}
                                      </p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                      <p className="text-sm font-semibold tabular-nums">
                                        {formatCurrency(product.price)}
                                      </p>

                                      <p className="mt-1 text-xs text-muted-foreground">
                                        Unit price
                                      </p>
                                    </div>
                                  </li>
                                ),
                              )}
                            </ul>
                          </section>

                          <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                            <div className="space-y-1">
                              <p className="text-sm font-medium">Order Total</p>

                              <p className="text-xs text-muted-foreground">
                                {order.orderProduct.reduce(
                                  (total, item) => total + item.quantity,
                                  0,
                                )}{" "}
                                items
                              </p>
                            </div>

                            <p className="text-xl font-bold tracking-tight tabular-nums">
                              {formatCurrency(order.total)}
                            </p>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <CommonPagination currentPage={currentPage} totalPages={totalPages} />
        )}
      </CardContent>
    </Card>
  );
};

export default OrdersPage;
