import { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import { companyApi, Company } from "@/lib/api";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";

export default function CompaniesPage() {
  const [data, setData] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    registrationNumber: "",
    phone: "",
    email: "",
  });
  const [saving, setSaving] = useState(false);

  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === "admin";

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      const response = await companyApi.getAllCompanies();
      setData(response.companies);
    } catch (error) {
      console.error("Failed to fetch companies:", error);
      toast.error("Failed to load companies");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      address: "",
      registrationNumber: "",
      phone: "",
      email: "",
    });
    setDialogOpen(true);
  };

  const openEdit = (c: Company) => {
    setEditing(c);
    setForm({
      name: c.name,
      address: c.address || "",
      registrationNumber: c.registrationNumber || "",
      phone: c.phone || "",
      email: c.email || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Company name is required");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await companyApi.updateCompany(editing.id, form);
        toast.success("Company updated");
      } else {
        await companyApi.createCompany({ ...form, status: "active" });
        toast.success("Company created");
      }
      setDialogOpen(false);
      fetchCompanies();
    } catch (error) {
      console.error("Failed to save company:", error);
      toast.error("Failed to save company");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Company) => {
    if (!confirm(`Are you sure you want to delete "${c.name}"?`)) return;

    try {
      await companyApi.deleteCompany(c.id);
      toast.success("Company deleted");
      fetchCompanies();
    } catch (error) {
      console.error("Failed to delete company:", error);
      toast.error("Failed to delete company");
    }
  };

  const columns = [
    { key: "name", label: "Name" },
    {
      key: "address",
      label: "Address",
      render: (c: Company) => c.address || "-",
    },
    {
      key: "registrationNumber",
      label: "Reg. Number",
      render: (c: Company) => c.registrationNumber || "-",
    },
    { key: "phone", label: "Phone", render: (c: Company) => c.phone || "-" },
    { key: "email", label: "Email", render: (c: Company) => c.email || "-" },
  ];

  return (
    <div>
      <PageHeader
        title="Companies"
        description="Manage registered companies."
        action={
          isAdmin && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="w-4 h-4 mr-1" />
              Add Company
            </Button>
          )
        }
      />
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <DataTable
          data={data}
          columns={columns}
          searchKey="name"
          actions={(c: Company) =>
            isAdmin ? (
              <div className="flex items-center gap-1 justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => openEdit(c)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => handleDelete(c)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ) : null
          }
        />
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Company" : "Create Company"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Reg. Number</Label>
                <Input
                  value={form.registrationNumber}
                  onChange={(e) =>
                    setForm({ ...form, registrationNumber: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email</Label>
              <Input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <RefreshCw className="w-4 h-4 mr-2 animate-spin" />}
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
