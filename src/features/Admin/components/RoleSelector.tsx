import { Combobox } from "@/components/ui/combobox";
import { tt } from "@/components/languages/hardcodedTranslate";
import { USER_ROLE_MAP } from "../constants";

export function RoleSelector({ userRole, busy, onRoleChange }: {
  userRole: number;
  busy: boolean;
  onRoleChange: (role: number) => void;
}) {
  return <Combobox value={String(userRole)} onChange={value => onRoleChange(Number(value))} clearable={false}
    disabled={busy} width="w-28" className="h-8"
    ariaLabel={tt("Change role")} placeholder={USER_ROLE_MAP[2].label} searchPlaceholder={tt("Search roles…")}
    options={Object.entries(USER_ROLE_MAP).map(([value, role]) => ({ value, label: role.label }))} />;
}
