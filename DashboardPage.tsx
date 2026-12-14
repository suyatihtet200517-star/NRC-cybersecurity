import { useEffect, useState } from "react";
import { Users, Building2, FileText, Clock } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { useAuthStore } from "@/store/authStore";
import { dashboardApi, DashboardStats } from "@/lib/api";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardApi.getStats();
        setStats(data);
      } catch (err: any) {
        console.error("Failed to fetch dashboard stats:", err);
        // Check if it's a permission error
        if (err.response?.status === 403) {
          setError("You don't have permission to view the dashboard");
        } else if (err.response?.status === 401) {
          setError("Please login to view the dashboard");
        } else {
          setError("Failed to load dashboard data");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Loading..." />
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Error" />
        <div className="flex items-center justify-center h-64">
          <div className="text-destructive">{error}</div>
        </div>
      </div>
    );
  }

  const pending = stats?.pendingCount || 0;
  const approved = stats?.approvedCount || 0;
  const total = stats?.totalNRCProcesses || 0;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.firstName || user?.username || "User"}`}
        description="Here's an overview of the immigration management system."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          icon={Users}
          color="primary"
        />
        <StatCard
          title="Companies"
          value={stats?.totalCompanies || 0}
          icon={Building2}
          color="accent"
        />
        <StatCard
          title="NRC Applications"
          value={total}
          icon={FileText}
          color="warning"
        />
        <StatCard
          title="Pending Review"
          value={pending}
          icon={Clock}
          color="destructive"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">
            Recent NRC Applications
          </h3>
          <div className="space-y-3">
            {stats?.recentProcesses && stats.recentProcesses.length > 0 ? (
              stats.recentProcesses.map((nrc) => (
                <div
                  key={nrc.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">{nrc.applicantName}</p>
                    <p className="text-xs text-muted-foreground">
                      {nrc.company?.name || "N/A"}
                    </p>
                  </div>
                  <StatusBadge status={nrc.status} />
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent applications
              </p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-lg border p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">
            System Overview
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Approval Rate
              </span>
              <span className="text-sm font-medium">
                {total > 0 ? Math.round((approved / total) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-success h-2 rounded-full"
                style={{
                  width: `${total > 0 ? (approved / total) * 100 : 0}%`,
                }}
              />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Pending Rate
              </span>
              <span className="text-sm font-medium">
                {total > 0 ? Math.round((pending / total) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-warning h-2 rounded-full"
                style={{ width: `${total > 0 ? (pending / total) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
