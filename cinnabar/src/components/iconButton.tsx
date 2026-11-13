import { type MouseEvent } from "react";
import Icon, { type IconName } from "./icon";
/**
 * Component (Shared). A button that shows only an icon.
 *
 * @remarks
 * ### Description
 * Wraps `Icon` in a button with a hover state. The label is not visible, but it is announced to screen readers.
 *
 *
 * ### Props
 * - `icon`: which icon to draw (`IconName`).
 * - `label`: accessible name of the button.
 * - `onClick`: optional function called on click. It receives the click event, so callers can read the button's position.
 * - `disabled`: whether the button is greyed out and cannot be clicked.
 *
 * ### Relationships
 * - Used by: `ProjectListToolbar`, `ProjectListItem`
 * - Uses: `Icon`
 *
 * ### Current limitations
 * - Without `onClick` the button does nothing. Current callers rely on this as a stub.
 */
export default function IconButton({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: IconName;
  label: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`p-2 rounded text-(color:--text-muted) ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-pointer hover:text-(color:--primary) hover:bg-(--bg-light)"
      }`}
    >
      <Icon name={icon} />
    </button>
  );
}


/**
 * Component (Shared). A button that shows only an icon.
 *
 * @remarks
 * ### Description
 * Wraps `Icon` in a button with a hover state. The label is not visible, but it is announced to screen readers.
 */