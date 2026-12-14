import { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import { nrcProcessApi, companyApi, Company, NRCProcess } from "@/lib/api";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";

const emptyForm = {
  applicantName: "",
  nrcNumber: "",
  fatherName: "",
  birthDate: "",
  gender: "",
  nationality: "Myanmar",
  address: "",
  status: "PENDING" as "PENDING" | "APPROVED" | "REJECTED",
  remarks: "",
  companyId: "",
};

export default function NRCProcessesPage() {
  const [data, setData] = useState<NRCProcess[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<NRCProcess | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const currentUser = useAuthStore((s) => s.user);
  const isAdminOrManager =
    currentUser?.role === "admin" || currentUser?.role === "manager";

  const fetchData = async () => {
    try {
      setIsLoading(true);
      // Fetch processes and companies separately so one failure doesn't break all
      try {
        const processesRes = await nrcProcessApi.getAllProcesses();
        setData(processesRes.nrcProcesses);
      } catch (e) {
        console.error("Failed to fetch processes:", e);
      }

      try {
        const companiesRes = await companyApi.getAllCompanies();
        setCompanies(companiesRes.companies);
      } catch (e) {
        console.error("Failed to fetch companies:", e);
        // Don't show error for companies - user can still submit without company
      }
    } catch (error: any) {
      console.error("Failed to fetch data:", error);
      if (error.response?.status === 403) {
        toast.error("You don't have permission to view NRC processes");
      } else if (error.response?.status === 401) {
        toast.error("Please login to view NRC processes");
      } else {
        toast.error("Failed to load data");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (n: NRCProcess) => {
    setEditing(n);
    setForm({
      applicantName: n.applicantName,
      nrcNumber: n.nrcNumber || "",
      fatherName: n.fatherName || "",
      birthDate: n.birthDate ? n.birthDate.split("T")[0] : "",
      gender: n.gender || "",
      nationality: n.nationality || "",
      address: n.address || "",
      status: n.status as "PENDING" | "APPROVED" | "REJECTED",
      remarks: n.remarks || "",
      companyId: n.companyId || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.applicantName.trim()) {
      toast.error("Applicant name is required");
      return;
    }

    setSaving(true);
    try {
      const payload: any = {
        applicantName: form.applicantName,
        nrcNumber: form.nrcNumber || null,
        fatherName: form.fatherName || null,
        birthDate: form.birthDate || null,
        gender: form.gender || null,
        nationality: form.nationality,
        address: form.address || null,
        remarks: form.remarks || null,
        companyId: form.companyId || null,
      };

      // Only admin/manager can set status, regular users always create as PENDING
      if (isAdminOrManager && editing) {
        payload.status = form.status;
      }

      if (editing) {
        await nrcProcessApi.updateProcess(editing.id, payload);
        toast.success("NRC process updated");
      } else {
        await nrcProcessApi.createProcess(payload);
        toast.success("NRC process created");
      }
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      console.error("Failed to save NRC process:", error);
      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Failed to save NRC process");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (n: NRCProcess) => {
    if (!confirm(`Are you sure you want to delete "${n.applicantName}"?`))
      return;

    try {
      await nrcProcessApi.deleteProcess(n.id);
      toast.success("NRC process deleted");
      fetchData();
    } catch (error) {
      console.error("Failed to delete NRC process:", error);
      toast.error("Failed to delete NRC process");
    }
  };

  const columns = [
    { key: "applicantName", label: "Applicant" },
    {
      key: "nrcNumber",
      label: "NRC Number",
      render: (n: NRCProcess) => n.nrcNumber || "—",
    },
    {
      key: "gender",
      label: "Gender",
      render: (n: NRCProcess) => n.gender || "—",
    },
    {
      key: "company",
      label: "Office",
      render: (n: NRCProcess) => n.company?.name || "—",
    },
    {
      key: "status",
      label: "Status",
      render: (n: NRCProcess) => <StatusBadge status={n.status} />,
    },
    {
      key: "createdAt",
      label: "Date",
      render: (n: NRCProcess) =>
        n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "—",
    },
  ];

  return (
    <div>
      <PageHeader
        title="NRC Processes"
        description="Track and manage NRC applications."
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="w-4 h-4 mr-1" />
            New Application
          </Button>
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
          searchKey="applicantName"
          actions={(n: NRCProcess) => (
            <div className="flex items-center gap-1 justify-end">
              {isAdminOrManager && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => openEdit(n)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => handleDelete(n)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </>
              )}
            </div>
          )}
        />
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit NRC Process" : "New NRC Application"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-1.5">
              <Label className="text-xs">Applicant Name *</Label>
              <Input
                value={form.applicantName}
                onChange={(e) =>
                  setForm({ ...form, applicantName: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">NRC Number</Label>
                <Input
                  value={form.nrcNumber}
                  onChange={(e) =>
                    setForm({ ...form, nrcNumber: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Father's Name</Label>
                <Input
                  value={form.fatherName}
                  onChange={(e) =>
                    setForm({ ...form, fatherName: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Birth Date</Label>
                <Input
                  type="date"
                  value={form.birthDate}
                  onChange={(e) =>
                    setForm({ ...form, birthDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Gender</Label>
                <Select
                  value={form.gender}
                  onValueChange={(v) => setForm({ ...form, gender: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Nationality</Label>
                <Input
                  value={form.nationality}
                  onChange={(e) =>
                    setForm({ ...form, nationality: e.target.value })
                  }
                />
              </div>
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
                <Label className="text-xs">Office</Label>
                <Select
                  value={form.companyId}
                  onValueChange={(v) => setForm({ ...form, companyId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select office" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.length > 0 ? (
                      companies.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="p-2 text-sm text-muted-foreground">
                        No offices available
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
              {isAdminOrManager && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) =>
                      setForm({
                        ...form,
                        status: v as "PENDING" | "APPROVED" | "REJECTED",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Remarks</Label>
              <Textarea
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                rows={2}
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
