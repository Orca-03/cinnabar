import type { FileStage } from "../types/importBatchData"

const STAGE_LABEL: Record<FileStage, string> = {
  staged: "Staged",
  extracting: "Extracting",
  extracted: "Extracted",
  skipped: "Skipped",
};

const STAGE_COLOR: Record<FileStage, string> = {
  staged: "text-(color:--text-muted)",
  extracting: "text-(color:--primary)",
  extracted: "text-(color:--success)",
  skipped: "text-(color:--warning)",
};

/**
 * Component (Import side). The word showing where a file is in its life, replacing the progress bar.
 *
 * @remarks
 * ### Props
 * - `stage`: the file's stage.
 * - `skipReason`: why a skipped file was skipped. It shows as a tooltip.
 *
 * ### Relationships
 * - Used by: `ImportItem`
 */
export default function StageLabel({ stage, skipReason }: { stage: FileStage; skipReason?: string | null }) {
  return (
    <span title={skipReason ?? undefined} className={`w-20 shrink-0 text-right text-xs ${STAGE_COLOR[stage]}`}>
      {STAGE_LABEL[stage]}
    </span>
  );
}