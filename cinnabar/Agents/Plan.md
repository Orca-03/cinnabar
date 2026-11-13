This is the Step D3 plan for your agent. It assumes D1 and D2 are finished. I chose these details, so change any you disagree with:
- The dialog message is `Are you sure you want to delete "NAME" ? You can recover the file in the Recycle Bin`.
- The confirm button says "Delete".
- A failed delete keeps the dialog open and shows the error text inside it.
- Escape cancels, and clicking the backdrop does nothing.
- Focus starts on Cancel, so a stray Enter can't delete anything.

---

# Plan: Step D3, confirm dialog and real delete

## Goal
Make "Delete project" in the kebab menu open an in-app confirmation. On confirm, call the Rust `delete_project` command, then reload the list. Follow the `Agents.md` rules: components render, hooks hold behavior, components and hooks use default exports, and colors come only from App.css variables. No Rust changes.

## Out of scope
- Rust, and the context menu code.
- A focus trap in the dialog, an undo button, and toast notifications.
- Using the dialog anywhere except project delete.

## Step 0: Read first
Read `useProjectDashboard.ts`, `projectDashboard.tsx`, `shared/projectCommands.ts` and `shared/projectData.ts`. Use real paths and names wherever they differ from the code below.

## Step 1: Create `components/confirmDialog.tsx`

```tsx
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
```
Per `Agents.md`, constants go at the top, so keep `BUTTON_BASE` where it is, directly after the type.

## Step 2: Add `deleteProject` to `shared/projectCommands.ts`
Add it next to the existing wrappers. It's a named export, like the others.

```ts
/**
 * Utility (Projects). Asks the backend to move a project folder to the Recycle Bin.
 *
 * @remarks
 * Calls the Rust command `delete_project`, which refuses anything that is not a project folder directly inside the Cinnabar folder. The promise rejects with the command's error text, for example when a file in the project is open in another program.
 *
 * ### Relationships
 * - Used by: `useDeleteProject`
 *
 * @param path - The absolute path of the project folder.
 */
export async function deleteProject(path: string): Promise<void> {
  await invoke("delete_project", { path });
}
```

## Step 3: Create `useDeleteProject.ts` (next to `useProjectDashboard.ts`)

```ts
import { useState } from "react";
import { deleteProject } from "./shared/projectCommands";
import type { ProjectData } from "./shared/projectData";

/** Turns whatever was thrown into text for the dialog. */
function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Hook (Projects). Holds the state of the delete confirmation and runs the delete.
 *
 * @remarks
 * ### Implementation Logic
 * - `projectToDelete` state: the project the dialog is asking about, or null when no dialog is open.
 * - `isDeleting` state: true while the delete is running.
 * - `deleteErrorMessage` state: the text of the last failed delete, or null.
 * - `requestDelete()`: opens the dialog for a project and clears any earlier error.
 * - `cancelDelete()`: closes the dialog and clears the error. It does nothing while a delete is running.
 * - `confirmDelete()`: calls `deleteProject()`. On success it closes the dialog. On failure it keeps the dialog open and stores the error text. In both cases it then reloads the list, so the page shows what is really on disk. If the deleted project was the active one, the stale-selection check in `useProjectDashboard` clears the selection after the reload.
 * - `errorText()` (internal): turns a thrown value into text.
 *
 * ### Relationships
 * - Used by: `useProjectDashboard`
 * - Uses: `deleteProject`
 *
 * ### Current limitations
 * - If a delete fails halfway (for example a file is open in another program), the folder may be left in either state. The reload shows which.
 *
 * @param reloadProjects - Reloads the project list. Called after every delete attempt.
 * @returns `projectToDelete`, `isDeleting`, `deleteErrorMessage`, `requestDelete`, `confirmDelete` and `cancelDelete`.
 */
export default function useDeleteProject(reloadProjects: () => Promise<void>) {
  const [projectToDelete, setProjectToDelete] = useState<ProjectData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<string | null>(null);

  function requestDelete(project: ProjectData) {
    setDeleteErrorMessage(null);
    setProjectToDelete(project);
  }

  function cancelDelete() {
    if (isDeleting) return;
    setProjectToDelete(null);
    setDeleteErrorMessage(null);
  }

  async function confirmDelete() {
    if (projectToDelete === null || isDeleting) return;
    setIsDeleting(true);
    setDeleteErrorMessage(null);
    try {
      await deleteProject(projectToDelete.path);
      setProjectToDelete(null);
    } catch (error) {
      setDeleteErrorMessage(errorText(error));
    } finally {
      setIsDeleting(false);
    }
    await reloadProjects();
  }

  return {
    projectToDelete,
    isDeleting,
    deleteErrorMessage,
    requestDelete,
    confirmDelete,
    cancelDelete,
  };
}
```

## Step 4: Update `useProjectDashboard.ts`
- Delete the temporary `requestDelete` function from D2.
- Call `useDeleteProject(reloadProjects)` right after `useProjectsFromDisk()`, and destructure `projectToDelete`, `isDeleting`, `deleteErrorMessage`, `requestDelete`, `confirmDelete` and `cancelDelete` from it.
- `isBusy` becomes `isLoading || isCreating || isDeleting`.
- Return those six values too. The default export stays.
- Comment changes:
  - Replace the temporary `requestDelete()` bullet with: `- useDeleteProject(reloadProjects) supplies the state and actions of the delete dialog. It receives the reload function, so the list is reloaded after every delete attempt.`
  - Change the `isBusy` bullet to: `- isBusy: true while loading, creating or deleting, so the toolbar can disable its buttons.`
  - Relationships, Uses: add `useDeleteProject`.
  - `@returns`: replace `requestDelete` with `projectToDelete`, `isDeleting`, `deleteErrorMessage`, `requestDelete`, `confirmDelete` and `cancelDelete`.

## Step 5: Update `projectDashboard.tsx`
- Destructure the six values from `useProjectDashboard()` (`requestDelete` is already there).
- Keep `onDeleteProject={requestDelete}` on `ProjectListPanel`.
- Render the dialog as the last child of the page's outermost element. It is `fixed`, so its position in the tree doesn't matter.

```tsx
{projectToDelete && (
  <ConfirmDialog
    title="Delete project"
    message={`Move "${projectToDelete.name}" and every file in it to the Recycle Bin?`}
    confirmLabel="Delete"
    isBusy={isDeleting}
    errorMessage={deleteErrorMessage}
    onConfirm={confirmDelete}
    onCancel={cancelDelete}
  />
)}
```
- Import `ConfirmDialog` as a default import from `components/confirmDialog`.
- Comment changes: in Description, append `A confirmation dialog appears when a project's "Delete project" option is chosen.` In Relationships, Uses: add `ConfirmDialog`.

## Step 6: Housekeeping
- `typedoc.json`: add `src/components/confirmDialog.tsx` and `useDeleteProject.ts` (full paths).
- `guides/index.md`: add links to the two generated docs, and add `ConfirmDialog` and `useDeleteProject` to the tree under `ProjectDashboard`.
- Create `guides/project-delete-flow.md`, and add it to the index:

````markdown
# Project Delete Flow

Deleting a project takes a menu choice, a confirmation, and a Rust command that moves the folder to the Recycle Bin.

```mermaid
sequenceDiagram
    participant LI as ProjectListItem menu
    participant UD as useDeleteProject
    participant PD as ProjectDashboard
    participant CD as ConfirmDialog
    participant RS as Rust delete_project

    LI->>UD: requestDelete(project)
    UD-->>PD: projectToDelete is set
    PD->>CD: shows the dialog
    CD->>UD: onConfirm: confirmDelete()
    UD->>RS: delete_project(path)
    RS-->>UD: ok, or an error text
    UD->>UD: ok closes the dialog, an error keeps it open with the text
    UD->>PD: reloadProjects()
    Note over PD: a deleted active project is cleared by the stale-selection check
```

## Notes
- Rust checks the path again and refuses anything that is not a project folder directly inside the Cinnabar folder, so the dialog is a convenience for the user, not the safety check.
- The folder goes to the Recycle Bin, so a mistaken delete can be restored by hand. After restoring, reload the list.
````
- `Directory.md`: add the three new files and the guide.

## Step 7: Verify
1. Run the build script from `package.json` (one-line explanation first). No type errors.
2. Run `npm run docs`. Each new entry point has exactly one `.md`. If TypeDoc flattens the output, stop and report.
3. Search the new files for hex, hsl or rgb values. There should be none.
4. Search `projectDashboard.tsx` for `useState`, `useEffect`, `async` and `try`. There should be none.
5. Search for `requestDelete` and confirm the temporary `console.log` version is gone.

## User test (in `tauri dev`)
Use throwaway projects.

1. Kebab, then "Delete project". A dialog shows the project's name, and Cancel is focused. Cancel closes it. Escape closes it. Clicking the backdrop does nothing.
2. Delete a project. It disappears from the list and appears in the Recycle Bin, and the dialog closes.
3. Delete the **selected** project. The selection clears and the Import tab disables.
4. Delete an unreadable project. It works.
5. While the delete runs, the buttons are disabled. The + and reload buttons are disabled too.
6. **Failure case:** open a file from a project in another program, then try to delete it. The dialog stays open and shows an error in the error color. Report the text, and what state the folder is left in.
7. Restore a deleted project from the Recycle Bin and click reload. It reappears.
8. Check that Tab can leave the dialog (known limitation).

## Done when
- Confirming deletes the project through Rust, and the list updates.
- A failed delete shows its error and keeps the dialog open.
- The files above have their comments, and no `Agents.md` rule is broken.

---