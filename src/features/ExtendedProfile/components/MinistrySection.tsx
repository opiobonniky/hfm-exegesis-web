import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { Briefcase } from "lucide-react";
import { MINISTRY_GROUPS } from "../constants";
import type { ExtendedProfileData } from "../hooks/useExtendedProfilePage";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  form: ExtendedProfileData;
  updateField: (key: keyof ExtendedProfileData, val: string) => void;
}

export function MinistrySection({ form, updateField }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5 text-blue-500" />{tt("Ministry Information")}</CardTitle>
        <CardDescription>{tt("Your ministry involvement and spiritual gifts")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{tt("Ministry Group")}</Label>
          <Combobox value={form.ministryGroup} onChange={v => updateField("ministryGroup", v)}
            ariaLabel={tt("Ministry Group")} placeholder={tt("Select ministry group")} width="w-full" clearable={false}
            options={MINISTRY_GROUPS.map(value => ({ value, label: value }))} />
        </div>
        <div className="space-y-2">
          <Label>{tt("Service Position")}</Label>
          <Input value={form.servicePosition} onChange={(e) => updateField("servicePosition", e.target.value)} placeholder={tt("e.g. Worship Leader, Small Group Facilitator")} />
        </div>
        <div className="space-y-2">
          <Label>{tt("Spiritual Gifts")}</Label>
          <Input value={form.spiritualGifts} onChange={(e) => updateField("spiritualGifts", e.target.value)} placeholder={tt("e.g. Teaching, Prophecy, Healing (comma-separated)")} />
        </div>
      </CardContent>
    </Card>
  );
}
