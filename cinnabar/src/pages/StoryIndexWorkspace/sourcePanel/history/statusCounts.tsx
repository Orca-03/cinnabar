import Icon, { type IconName } from "@/components/icon";
import { ENTITY_STATUSES, type EntityStatus } from "@/shared/entityStatus";

const STATUS_ICON: Record<EntityStatus, IconName> = { New: "new", Updated: "updated", Merged: "merged" };

const STATUS_COLOR: Record<EntityStatus, string> = {
  New: "text-(color:--success)",
  Updated: "text-(color:--warning)",
  Merged: "text-(color:--merge)",
};

// One icon and number per status, in place of the words New, Updated and Merged.
export default function StatusCounts({ counts }: { counts: Record<EntityStatus, number> }) {
  return (
    <span className="flex items-center gap-3">
      {ENTITY_STATUSES.map((status) => (
        <span key={status} title={status} className={`flex items-center gap-1 ${STATUS_COLOR[status]}`}>
          <Icon name={STATUS_ICON[status]} />
          {counts[status]}
        </span>
      ))}
    </span>
  );
}