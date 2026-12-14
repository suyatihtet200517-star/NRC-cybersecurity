import { useState } from "react";
import { roles as mockRoles } from "@/data/mockData";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { Role } from "@/types";
import { toast } from "sonner";

export default function RolesPage() {
  const [data, setData] = useState(mockRoles);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });

  const openCreate = () => { setEditing(null); setForm({ name: "", description: "" }); setDialogOpen(true); };
  const openEdit = (r: Role) => { setEditing(r); setForm({ name: r.name, description: r.description || "" }); setDialogOpen(true); };

  const handleSave = () => {
    if (!form.name.trim()) { toast.error("Role name is required"); return; }
    if (editing) {
      setData(data.map((r) => r.id === editing.id ? { ...r, ...form } : r));
      toast.success("Role updated");
    } else {
      setData([...data, { id: Date.now(), ...form }]);
      toast.success("Role created");
    }
    setDialogOpen(false);
  };

  const handleDelete = (r: Role) => { setData(data.filter((x) => x.id !== r.id)); toast.success("Role deleted"); };

  const columns = [
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
  ];

  return (
    <div>
      <PageHeader title="Roles" description="Define roles and permissions." action={<Button size="sm" onClick={openCreate}><Plus className="w-4 h-4 mr-1" />Add Role</Button>} />
      <DataTable data={data} columns={columns} searchKey="name" actions={(r: Role) => (
        <div className="flex items-center gap-1 justify-end">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(r)}><Pencil className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(r)}><Trash2 className="w-3.5 h-3.5" /></Button>
        </div>
      )} />
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Role" : "Create Role"}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5"><Label className="text-xs">Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>Save</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
