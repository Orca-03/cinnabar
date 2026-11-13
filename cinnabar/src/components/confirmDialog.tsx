import { useId, type KeyboardEvent } from "react";

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  isBusy: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

const BUTTON_BASE = "cursor-pointer rounded-md px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Component (Shared). A modal that asks the user to confirm or cancel an action.
 *
 * @remarks
 * ### Description
 * Covers the window with a dim backdrop and shows a title, a message and two buttons. An error message can be shown inside it, so a failed action does not close the dialog silently.
 *
 * ### Props
 * - `title`: the heading of the dialog.
 * - `message`: the question being asked.
 * - `confirmLabel`: the text of the confirm button.
 * - `isBusy`: true while the confirmed action is running. Both buttons are disabled and Escape does nothing.
 * - `errorMessage`: an error to show above the buttons, or null.
 * - `onConfirm`: function called when the confirm button is clicked.
 * - `onCancel`: function called when Cancel is clicked or Escape is pressed.
 *
 * ### Implementation Logic
 * - The dialog has `role="alertdialog"`, with its title and message linked through ids from `useId()`.
 * - The Cancel button has `autoFocus`, so the safe choice is focused first.
 * - The backdrop is focusable (`tabIndex={-1}`). Clicking anywhere in the dialog keeps focus inside the backdrop, so the Escape handler on the backdrop keeps working.
 * - `handleKeyDown()`: cancels on Escape unless `isBusy` is true.
 * - While `isBusy` is true, the confirm button shows its label followed by an ellipsis.
 * - Clicking the backdrop does nothing, so the dialog cannot be dismissed by accident.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 *
 * ### Current limitations
 * - There is no focus trap, so Tab can move focus to the page behind the backdrop.
 */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  isBusy,
  errorMessage,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const messageId = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && !isBusy) onCancel();
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-(--bg-dark)/60 outline-none"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="w-96 max-w-[90vw] rounded-xl border border-(color:--text-more-muted) bg-(--bg) p-6 text-(color:--text)"
      >
        <h2 id={titleId} className="mb-2 text-xl">
          {title}
        </h2>
        <p id={messageId} className="mb-4 text-(color:--text-muted)">
          {message}
        </p>
        {errorMessage && (
          <p role="alert" className="mb-4 text-(color:--error-color)">
            {errorMessage}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            autoFocus
            disabled={isBusy}
            onClick={onCancel}
            className={`${BUTTON_BASE} border border-(color:--text-more-muted) hover:bg-(--bg-light)`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            className={`${BUTTON_BASE} bg-(--error-color) text-(color:--bg-dark)`}
          >
            {isBusy ? `${confirmLabel}…` : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
