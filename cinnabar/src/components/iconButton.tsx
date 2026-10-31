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
 * - `onClick`: optional function called on click.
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
}: {
  icon: IconName;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="p-2 rounded cursor-pointer text-(color:--text-muted) hover:text-(color:--primary) hover:bg-(--bg-light)"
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