import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type StatusMessage = { text: string; kind: "info" | "error" };

type StatusMessageValue = {
  message: StatusMessage | null;
  showMessage: (text: string, kind?: StatusMessage["kind"]) => void;
  clearMessage: () => void;
};

const StatusMessageContext = createContext<StatusMessageValue | null>(null);

/** Holds the one message the global status bar shows. A new message replaces the old one. */
export function StatusMessageProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<StatusMessage | null>(null);
  const showMessage = useCallback(
    (text: string, kind: StatusMessage["kind"] = "info") => setMessage({ text, kind }),
    [],
  );
  const clearMessage = useCallback(() => setMessage(null), []);
  const value = useMemo(() => ({ message, showMessage, clearMessage }), [message, showMessage, clearMessage]);
  return <StatusMessageContext.Provider value={value}>{children}</StatusMessageContext.Provider>;
}

export function useStatusMessage() {
  const value = useContext(StatusMessageContext);
  if (value === null) throw new Error("useStatusMessage must be used inside StatusMessageProvider");
  return value;
}