import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import CommonPagination from "@/components/products/common-pagination";
import { getCustomers } from "@/server/actions/get-customers";
import { Badge } from "@/components/ui/badge";

const CustomersPage = async ({
  searchParams,
}: {
  searchParams: { page?: string };
}) => {
  const session = await auth();
  if (!session) return redirect("/");

  if (session.user.role !== "admin") {
    redirect("/");
  }

  const page = Number(searchParams.page) || 1;

  const res = await getCustomers(page, 10);

  if ("error" in res) return <div>Error: {res.error}</div>;

  const { Customers, totalPages, currentPage } = res;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Directory</CardTitle>
        <CardDescription>
          View and audit all verified account holders and purchase behaviors
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableCaption>
            A list of your verified customer accounts and transactional statues.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>CUSTOMER</TableHead>
              <TableHead>ID</TableHead>

              <TableHead className="text-center">TOTAL ORDERS</TableHead>
              <TableHead className="text-center">TOTAL SPEND</TableHead>
              <TableHead className="text-center">STATUS</TableHead>

              {/* <TableHead className="text-center">Action</TableHead> */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Customers.map((customer) => {
              return (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div className="flex gap-4">
                      <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-md border">
                        <Image
                          src={
                            customer.image || "/images/placeholder-product.png"
                          }
                          alt={customer.name || "Customer"}
                          className="rounded-xl"
                        />
                      </div>
                      <div>
                        <h3>{customer.name}</h3>
                        <span className="text-muted-foreground mt-4 block text-sm">
                          {customer.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {customer.customerID}
                  </TableCell>

                  <TableCell className="text-center">
                    {customer.totalOrders}
                  </TableCell>

                  <TableCell className="text-center font-medium text-green-600">
                    {formatCurrency(customer.totalSpend)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        customer.status == "Active"
                          ? "border-green-200 bg-green-200 text-green-700"
                          : "border-red-200 bg-red-100 text-red-600"
                      }
                    >
                      {customer.status}
                          </Badge>
                          
                      </TableCell>
                      {/* <TableCell>
                          <Button> View Detail</Button>
                      </TableCell> */}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <CommonPagination currentPage={currentPage} totalPages={totalPages} />
      </CardContent>
    </Card>
  );
};

export default CustomersPage;
