import AnalyticsCard from "@/components/analytics/analytics-card";
import AnalyticsChart from "@/components/analytics/analytics-chart";
import { analytics, weeklyAnalytics } from "@/server/actions/analytics";
import { Clock, CheckCircle2, Users, Package } from "lucide-react";

const AnalyticsPage = async () => {
  const [data, weeklyAnalyticsData] = await Promise.all([
    analytics(),
    weeklyAnalytics(),
  ]);

  if (!data) {
    return (
      <main className="space-y-4">
        <h1 className="text-xl font-semibold">
          Dashboard Analytics
        </h1>

        <p className="text-muted-foreground">
          Unable to load analytics. Please try again later.
        </p>
      </main>
    );
  }

  const stats = [
    {
      title: "Pending Orders",
      count: data.pendingOrders,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      title: "Completed Orders",
      count: data.completedOrders,
      icon: CheckCircle2,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Total Users",
      count: data.totalUsers,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Total Products",
      count: data.productCount,
      icon: Package,
      color: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
  ];

  return (
    <main className="space-y-6">
      <h1 className="text-xl font-semibold">
        Dashboard Analytics
      </h1>

      <section
        aria-label="Analytics overview"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map(({ title, count, icon: Icon, color }) => (
          <AnalyticsCard
            key={title}
            title={title}
            count={count}
            icon={<Icon size={20} aria-hidden="true" />}
            color={color}
          />
        ))}
      </section>

      {weeklyAnalyticsData ? (
        <AnalyticsChart chartData={weeklyAnalyticsData} />
      ) : (
        <p className="text-muted-foreground">
          Unable to load weekly analytics.
        </p>
      )}
    </main>
  );
};

export default AnalyticsPage;