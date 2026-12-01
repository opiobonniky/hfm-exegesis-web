// ReadingPlanCard — single plan card for admin reading plans
import { Edit2, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ReadingPlan } from "../hooks/useAdminReadingPlans";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  plan: ReadingPlan;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

export function ReadingPlanCard({ plan, onEdit, onDelete, onView }: Props) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card p-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-sm line-clamp-1">{plan.title}</h3>
        <Badge variant={plan.isPublished ? "default" : "secondary"}>
          {plan.isPublished ? tt("Published") : tt("Draft")}
        </Badge>
      </div>
      {plan.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
          {plan.description}
        </p>
      )}
      <div className="flex items-center gap-2 mb-3">
        {plan.category && (
          <Badge variant="outline" className="text-[10px]">
            {plan.category}
          </Badge>
        )}
        <span className="text-[10px] text-muted-foreground">
          {plan.durationDays}{tt("days")}</span>
      </div>
      <div className="mt-auto flex items-center justify-end gap-1 pt-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
          onClick={onView}
          title={tt("View details")}
          aria-label={tt("View details")}
        >
          <Eye className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
          onClick={onEdit}
          title={tt("Edit")}
          aria-label={tt("Edit")}
        >
          <Edit2 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md p-0 text-muted-foreground hover:text-destructive"
          onClick={onDelete}
          title={tt("Delete")}
          aria-label={tt("Delete")}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
