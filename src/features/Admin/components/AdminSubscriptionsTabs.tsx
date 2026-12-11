// AdminSubscriptionsTabs — tab list + content routing for admin subscriptions
import { ShieldCheck, Users, Layers } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SUBSCRIPTION_TABS } from "../constants";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  Users,
};

interface Props {
  activeTab: string;
  onTabChange: (value: string) => void;
  children: ReactNode;
}

export function AdminSubscriptionsTabs({ activeTab, onTabChange, children }: Props) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="space-y-4">
      <TabsList aria-label="Subscriptions" className="h-auto w-full justify-stretch p-1 sm:w-auto">
        {SUBSCRIPTION_TABS.map((tab) => {
          const Icon = ICON_MAP[tab.icon] || Layers;
          return (
            <TabsTrigger key={tab.value} value={tab.value} className="min-h-9 flex-1 gap-2 px-4">
              <Icon className="size-4" aria-hidden="true" />
              {tab.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {children}
    </Tabs>
  );
}
