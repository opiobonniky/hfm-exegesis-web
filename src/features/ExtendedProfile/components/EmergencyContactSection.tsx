import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { Heart } from "lucide-react";
import { RELATIONSHIP_OPTIONS } from "../constants";
import type { ExtendedProfileData } from "../hooks/useExtendedProfilePage";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  form: ExtendedProfileData;
  updateField: (key: keyof ExtendedProfileData, val: string) => void;
}

export function EmergencyContactSection({ form, updateField }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-rose-500" />{tt("Emergency Contact")}</CardTitle>
        <CardDescription>{tt("Contact in case of emergency")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{tt("Contact Name")}</Label>
          <Input value={form.emergencyContactName} onChange={(e) => updateField("emergencyContactName", e.target.value)} placeholder={tt("Full name")} />
        </div>
        <div className="space-y-2">
          <Label>{tt("Contact Phone")}</Label>
          <Input value={form.emergencyContactPhone} onChange={(e) => updateField("emergencyContactPhone", e.target.value)} placeholder={tt("Phone number")} />
        </div>
        <div className="space-y-2">
          <Label>{tt("Relationship")}</Label>
          <Combobox value={form.emergencyContactRelationship} onChange={v => updateField("emergencyContactRelationship", v)}
            ariaLabel={tt("Relationship")} placeholder={tt("Select relationship")} width="w-full" clearable={false}
            options={RELATIONSHIP_OPTIONS.map(value => ({ value, label: value }))} />
        </div>
      </CardContent>
    </Card>
  );
}
