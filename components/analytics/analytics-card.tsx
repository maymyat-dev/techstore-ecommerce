import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type AnalyticsCardProps = {
  count: number;
  title: string;
  icon: ReactNode;
  color: string;
};

const AnalyticsCard = ({
  title,
  count,
  icon,
  color,
}: AnalyticsCardProps) => {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h2 className="font-medium text-muted-foreground">
            {title}
          </h2>

          <p className="text-3xl font-semibold tabular-nums">
            {count.toLocaleString()}
          </p>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            color,
          )}
        >
          {icon}
        </div>
      </CardContent>
    </Card>
  );
};

export default AnalyticsCard;