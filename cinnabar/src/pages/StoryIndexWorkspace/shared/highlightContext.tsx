/**
 * Shared. Holds the list of ids to highlight, so hovering an Output entity can light up its source files in the Import panel.
 * Contains `HighlightProvider` and `useHighlight`. See the highlight flow guide for the full sequence.
 *
 * @packageDocumentation
 */

import { createContext, useContext, useState, type ReactNode } from "react";

type HighlightValue = {
  highlightedIds: string[];
  setHighlightedIds: (ids: string[]) => void;
};

const HighlightContext = createContext<HighlightValue>({
  highlightedIds: [],
  setHighlightedIds: () => {},
});

/**
 * Context (Shared). Provides `highlightedIds` and `setHighlightedIds` to everything inside it.
 *
 * @remarks
 * ### Props
 * - `children`: the components that can read or write the highlight list.
 *
 * ### Implementation Logic
 * Keeps `highlightedIds` in state (starts as an empty list) and passes the state and setter through the context.
 *
 * ### Relationships
 * - Used by: `StoryIndexWorkspace`
 */
export function HighlightProvider({ children }: { children: ReactNode }) {
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);
  return (
    <HighlightContext.Provider value={{ highlightedIds, setHighlightedIds }}>
      {children}
    </HighlightContext.Provider>
  );
}

/**
 * Hook (Shared). Reads the highlight state.
 *
 * @remarks
 * Outside a `HighlightProvider` it returns an empty list and a setter that does nothing, so it never throws.
 *
 * ### Relationships
 * - Read by: `ImportItem`
 * - Written by: `EntityRow`
 *
 * @returns `highlightedIds` (list of import item ids) and `setHighlightedIds` (function that replaces the list).
 */
export function useHighlight() {
  return useContext(HighlightContext);
}