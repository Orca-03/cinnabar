/**
 * Context (App level). Holds the active project's folder path, so any component
 * can read which project is currently selected without prop drilling.
 *
 * @packageDocumentation
 */

import { createContext, useContext, useState, type ReactNode } from "react";

type ActiveProjectValue = {
  activeProjectPath: string | null;
  selectProject: (path: string) => void;
  clearProject: () => void;
};

const ActiveProjectContext = createContext<ActiveProjectValue | null>(null);

/**
 * Provider (App level). Holds the active project's path in state and provides it.
 *
 * @remarks
 * ### Props
 * - `children`: the components that can read or change the active project.
 *
 * ### Implementation Logic
 * - `activeProjectPath` starts as `null` (nothing selected).
 * - `selectProject(path)` sets it; `clearProject()` resets it to `null`.
 */
export function ActiveProjectProvider({ children }: { children: ReactNode }) {
  const [activeProjectPath, setActiveProjectPath] = useState<string | null>(null);

  function selectProject(path: string) {
    setActiveProjectPath(path);
  }

  function clearProject() {
    setActiveProjectPath(null);
  }

  return (
    <ActiveProjectContext.Provider value={{ activeProjectPath, selectProject, clearProject }}>
      {children}
    </ActiveProjectContext.Provider>
  );
}

/**
 * Hook (App level). Reads the active project from context.
 *
 * @remarks
 * Throws if used outside an `ActiveProjectProvider`, so a missing provider is
 * detected instead of silently returning null.
 *
 * @returns `{ activeProjectPath, selectProject, clearProject }`.
 */
export function useActiveProject() {
  const value = useContext(ActiveProjectContext);
  if (value === null) {
    throw new Error("useActiveProject must be used inside ActiveProjectProvider");
  }
  return value;
}

/**
 * Hook (App level). Returns the active project path as a plain `string`.
 *
 * @remarks
 * Throws if there is no active project (or no provider). Components that only
 * render when a project is selected can use this to skip null checks.
 */
export function useRequiredProjectPath() {
  const { activeProjectPath } = useActiveProject();
  if (activeProjectPath === null) {
    throw new Error("useRequiredProjectPath requires an active project");
  }
  return activeProjectPath;
}
