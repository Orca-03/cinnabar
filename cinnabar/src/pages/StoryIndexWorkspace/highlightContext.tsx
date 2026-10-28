import { createContext, useContext, useState, type ReactNode } from "react";

type HighlightValue = {
  highlightedIds: string[];
  setHighlightedIds: (ids: string[]) => void;
};

const HighlightContext = createContext<HighlightValue>({
  highlightedIds: [],
  setHighlightedIds: () => {},
});

export function HighlightProvider({ children }: { children: ReactNode }) {
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);
  return (
    <HighlightContext.Provider value={{ highlightedIds, setHighlightedIds }}>
      {children}
    </HighlightContext.Provider>
  );
}

export function useHighlight() {
  return useContext(HighlightContext);
}