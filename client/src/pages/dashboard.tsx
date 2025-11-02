import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, TrendingUp, Users, DoorOpen } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Dashboard() {
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: recentRatings, isLoading: isLoadingRatings } = useQuery({
    queryKey: ["/api/ratings", { limit: 10 }],
  });

  const { data: ratingDistribution } = useQuery({
    queryKey: ["/api/stats/distribution"],
  });

  if (isLoadingStats) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-muted rounded-lg"></div>
          <div className="h-32 bg-muted rounded-lg"></div>
        </div>
      </div>
    );
  }

  const pieColors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="p-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] mb-2">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Overview of housekeeping performance and guest feedback
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Total Ratings
                </p>
                <p className="text-4xl font-bold font-[family-name:var(--font-display)]" data-testid="stat-total-ratings">
                  {stats?.totalRatings || 0}
                </p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Star className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Average Score
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-4xl font-bold font-[family-name:var(--font-display)]" data-testid="stat-average-score">
                    {stats?.averageRating?.toFixed(1) || "0.0"}
                  </p>
                  <span className="text-lg text-muted-foreground">/ 5</span>
                </div>
              </div>
              <div className="p-3 bg-chart-2/10 rounded-lg">
                <TrendingUp className="w-6 h-6 text-chart-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Total Rooms
                </p>
                <p className="text-4xl font-bold font-[family-name:var(--font-display)]" data-testid="stat-total-rooms">
                  {stats?.totalRooms || 0}
                </p>
              </div>
              <div className="p-3 bg-chart-3/10 rounded-lg">
                <DoorOpen className="w-6 h-6 text-chart-3" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Total Staff
                </p>
                <p className="text-4xl font-bold font-[family-name:var(--font-display)]" data-testid="stat-total-staff">
                  {stats?.totalStaff || 0}
                </p>
              </div>
              <div className="p-3 bg-chart-4/10 rounded-lg">
                <Users className="w-6 h-6 text-chart-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Rating Distribution */}
        {ratingDistribution && ratingDistribution.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="font-[family-name:var(--font-display)]">
                Rating Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={ratingDistribution}
                    dataKey="count"
                    nameKey="rating"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => `${entry.rating} ★ (${entry.count})`}
                  >
                    {ratingDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="font-[family-name:var(--font-display)]">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoadingRatings ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : recentRatings && recentRatings.length > 0 ? (
                recentRatings.slice(0, 5).map((rating: any) => (
                  <div key={rating.id} className="flex items-center gap-4 pb-4 border-b last:border-0">
                    <div className="flex-1">
                      <p className="font-medium">Room {rating.room?.roomNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(rating.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-primary text-primary" />
                      <span className="font-semibold">{rating.rating}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No recent ratings</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
