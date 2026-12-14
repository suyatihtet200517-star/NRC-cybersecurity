import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const defaultSettings = [
  { key: "app_name", value: "Immigration Management System" },
  { key: "default_nationality", value: "Myanmar" },
  { key: "nrc_expiry_days", value: "365" },
  { key: "max_pending_applications", value: "100" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);

  const update = (key: string, value: string) => {
    setSettings(settings.map((s) => (s.key === key ? { ...s, value } : s)));
  };

  const handleSave = () => toast.success("Settings saved");

  return (
    <div>
      <PageHeader
        title="Settings"
        description="System configuration and preferences."
      />
      <div className="bg-card rounded-lg border p-6 max-w-2xl space-y-5">
        {settings.map((s) => (
          <div key={s.key} className="space-y-1.5">
            <Label className="text-xs font-medium capitalize">
              {s.key.replace(/_/g, " ")}
            </Label>
            <Input
              value={s.value}
              onChange={(e) => update(s.key, e.target.value)}
            />
          </div>
        ))}
        <div className="flex justify-end pt-2">
          <Button onClick={handleSave}>Save Settings</Button>
        </div>
      </div>
    </div>
  );
}
