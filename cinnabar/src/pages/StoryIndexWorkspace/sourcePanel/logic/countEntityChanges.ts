import { ENTITY_STATUSES, type EntityStatus } from "@/shared/entityStatus";
import type { ImportBatchData } from "../types/importBatchData";

// Placeholder: all zeros. Real counts need the Rust side to record entries per batch.
export function countEntityChanges(_batch: ImportBatchData): Record<EntityStatus, number> {
  const counts = {} as Record<EntityStatus, number>;
  for (const status of ENTITY_STATUSES) counts[status] = 0;
  return counts;
}