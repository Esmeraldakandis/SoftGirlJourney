import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function TourCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="w-full h-48" />
      <div className="p-5">
        <Skeleton className="h-4 w-24 mb-2" />
        <Skeleton className="h-6 w-40 mb-1" />
        <Skeleton className="h-4 w-full mb-4" />
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-9 w-full mt-4" />
      </div>
    </Card>
  );
}
