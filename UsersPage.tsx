import { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { User, userApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import {
  Shield,
  ShieldOff,
  ToggleLeft,
  ToggleRight,
  Trash2,
  RefreshCw,
  UserPlus,
} from "lucide-react";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "admin";

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await userApi.getAllUsers();
      setUsers(response.users);
    } catch (error: any) {
      console.error("Failed to fetch users:", error);
      if (error.response?.status === 403) {
        toast.error("Admin access required to view users");
      } else if (error.response?.status === 401) {
        toast.error("Please login to view users");
      } else {
        toast.error("Failed to load users");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (user: User) => {
    if (!isAdmin) {
      toast.error("Admin access required");
      return;
    }

    setActionLoading(user.id);
    try {
      const newStatus = user.status === "active" ? "inactive" : "active";
      await userApi.updateUser(user.id, { status: newStatus });
      toast.success(
        `User ${newStatus === "active" ? "activated" : "deactivated"} successfully`,
      );
      fetchUsers();
    } catch (error) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update user status");
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleRole = async (user: User) => {
    if (!isAdmin) {
      toast.error("Admin access required");
      return;
    }

    setActionLoading(user.id);
    try {
      const newRole = user.role === "admin" ? "user" : "admin";
      await userApi.updateUser(user.id, { role: newRole });
      toast.success(`User role changed to ${newRole}`);
      fetchUsers();
    } catch (error) {
      console.error("Failed to update role:", error);
      toast.error("Failed to update user role");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete || !isAdmin) return;

    setActionLoading(userToDelete.id);
    try {
      await userApi.deleteUser(userToDelete.id);
      toast.success("User deleted successfully");
      setDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (error) {
      console.error("Failed to delete user:", error);
      toast.error("Failed to delete user");
    } finally {
      setActionLoading(null);
    }
  };

  const openDeleteDialog = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const columns = [
    { key: "username", label: "Username" },
    { key: "email", label: "Email" },
    {
      key: "firstName",
      label: "First Name",
      render: (u: User) => u.firstName || "-",
    },
    {
      key: "lastName",
      label: "Last Name",
      render: (u: User) => u.lastName || "-",
    },
    {
      key: "role",
      label: "Role",
      render: (u: User) => (
        <Badge
          variant={
            u.role === "admin"
              ? "default"
              : u.role === "manager"
                ? "outline"
                : "secondary"
          }
        >
          {u.role === "admin"
            ? "Admin"
            : u.role === "manager"
              ? "Manager"
              : "User"}
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (u: User) => (
        <Badge variant={u.status === "active" ? "outline" : "destructive"}>
          {u.status === "active" ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (u: User) => new Date(u.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage system users, activate/deactivate accounts, and assign roles."
        action={
          <Button
            size="sm"
            onClick={() => (window.location.href = "/register")}
          >
            <UserPlus className="w-4 h-4 mr-1" />
            Add User
          </Button>
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <DataTable
          data={users}
          columns={columns}
          searchKey="username"
          actions={(u: User) => {
            const isCurrentUser = currentUser?.id === u.id;
            const isActionLoading = actionLoading === u.id;

            return (
              <div className="flex items-center gap-1 justify-end">
                {/* Toggle Status Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleToggleStatus(u)}
                  disabled={isCurrentUser || !isAdmin || isActionLoading}
                  title={u.status === "active" ? "Deactivate" : "Activate"}
                >
                  {u.status === "active" ? (
                    <ToggleRight className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <ToggleLeft className="w-3.5 h-3.5 text-red-500" />
                  )}
                </Button>

                {/* Toggle Role Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleToggleRole(u)}
                  disabled={isCurrentUser || !isAdmin || isActionLoading}
                  title={u.role === "admin" ? "Remove Admin" : "Make Admin"}
                >
                  {u.role === "admin" ? (
                    <ShieldOff className="w-3.5 h-3.5 text-orange-500" />
                  ) : (
                    <Shield className="w-3.5 h-3.5 text-blue-500" />
                  )}
                </Button>

                {/* Delete Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => openDeleteDialog(u)}
                  disabled={isCurrentUser || !isAdmin || isActionLoading}
                  title="Delete User"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            );
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete user "{userToDelete?.username}"?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
              disabled={actionLoading !== null}
            >
              {actionLoading ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
