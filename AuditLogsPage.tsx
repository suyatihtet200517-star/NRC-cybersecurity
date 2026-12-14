import { useState, useEffect } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { auditApi, AuditLog } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { RefreshCw, Search, Filter, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Action types for filtering
const ACTION_TYPES = [
  "USER_LOGIN",
  "USER_LOGOUT",
  "USER_REGISTER",
  "USER_PROFILE_UPDATE",
  "USER_CREATED",
  "USER_UPDATED",
  "USER_DELETED",
  "USER_ACTIVATED",
  "USER_DEACTIVATED",
  "USER_ROLE_CHANGED",
  "NRC_CASE_CREATED",
  "NRC_CASE_UPDATED",
  "NRC_CASE_DELETED",
  "NRC_CASE_APPROVED",
  "NRC_CASE_REJECTED",
  "NRC_CASE_VIEWED",
  "COMPANY_CREATED",
  "COMPANY_UPDATED",
  "COMPANY_DELETED",
  "DASHBOARD_VIEWED",
  "PERMISSION_DENIED",
  "UNAUTHORIZED_ACCESS",
];

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: "all",
    resource: "",
    limit: 50,
    offset: 0,
  });

  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "admin";

  const fetchAuditLogs = async () => {
    if (!isAdmin) return;

    try {
      setIsLoading(true);
      // Convert filters to API format
      const apiParams = {
        action: filters.action || undefined,
        resource: filters.resource || undefined,
        limit: filters.limit,
        offset: filters.offset,
      };
      const response = await auditApi.getAuditLogs(apiParams);
      setLogs(response.logs);
      setTotal(response.total);
    } catch (error: any) {
      console.error("Failed to fetch audit logs:", error);
      if (error.response?.status === 403) {
        toast.error("Admin access required to view audit logs");
      } else if (error.response?.status === 401) {
        toast.error("Please login to view audit logs");
      } else {
        toast.error("Failed to load audit logs");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [filters, isAdmin]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: key === "limit" ? parseInt(value) || 50 : value,
      offset: 0, // Reset to first page when filter changes
    }));
  };

  const handleRefresh = () => {
    fetchAuditLogs();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getActionBadgeColor = (action: string) => {
    if (action.includes("LOGIN") || action.includes("REGISTER")) {
      return "bg-blue-500";
    }
    if (action.includes("LOGOUT")) {
      return "bg-gray-500";
    }
    if (action.includes("APPROVED")) {
      return "bg-green-500";
    }
    if (action.includes("REJECTED") || action.includes("DELETED")) {
      return "bg-red-500";
    }
    if (action.includes("CREATED")) {
      return "bg-emerald-500";
    }
    if (action.includes("UPDATED")) {
      return "bg-amber-500";
    }
    if (action.includes("DENIED") || action.includes("UNAUTHORIZED")) {
      return "bg-red-600";
    }
    return "bg-slate-500";
  };

  if (!isAdmin) {
    return (
      <div className="container mx-auto py-6">
        <PageHeader title="Audit Logs" description="View system audit trail" />
        <div className="mt-8 p-8 text-center">
          <p className="text-muted-foreground">
            Admin access required to view audit logs.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <PageHeader
        title="Audit Logs"
        description="View system activity and security events"
      />

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-4 items-end">
        <div className="w-full md:w-48">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">
            Action Type
          </label>
          <Select
            value={filters.action}
            onValueChange={(value) =>
              handleFilterChange("action", value === "all" ? "" : value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All actions</SelectItem>
              {ACTION_TYPES.map((action) => (
                <SelectItem key={action} value={action}>
                  {action.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full md:w-48">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">
            Resource
          </label>
          <Input
            placeholder="e.g., User, NRCProcess"
            value={filters.resource}
            onChange={(e) => handleFilterChange("resource", e.target.value)}
          />
        </div>

        <div className="w-full md:w-32">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">
            Limit
          </label>
          <Select
            value={filters.limit.toString()}
            onValueChange={(value) => handleFilterChange("limit", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
              <SelectItem value="200">200</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Stats */}
      <div className="mt-4 text-sm text-muted-foreground">
        Showing {logs.length} of {total} audit records
      </div>

      {/* Table */}
      <div className="mt-4 rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead>Resource ID</TableHead>
              <TableHead>IP Address</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mx-auto" />
                  <p className="text-sm text-muted-foreground mt-2">
                    Loading audit logs...
                  </p>
                </TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  No audit logs found
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {log.user?.username || log.userId}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {log.user?.role}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getActionBadgeColor(log.action)}>
                      {log.action.replace(/_/g, " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>{log.resource}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {log.resourceId || "-"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {log.ipAddress || "-"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {total > filters.limit && (
        <div className="mt-4 flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={filters.offset === 0}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                offset: Math.max(0, prev.offset - prev.limit),
              }))
            }
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={filters.offset + filters.limit >= total}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                offset: prev.offset + prev.limit,
              }))
            }
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
