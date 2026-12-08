// this might be redundant because there are already browse entries function and it got repeated under search

import { useCallback, useEffect, useState } from "react";
import { listEntryFiles, readEntryFile } from "../browseCommands";

export function useBrowseEntries(projectPath: string | null) {
  const [entries, setEntries] = useState<string[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reloadEntries = useCallback(async () => {
    if (!projectPath) {
      setEntries([]);
      setSelectedEntry(null);
      setContent(null);
      setError(null);
      return;
    }

    setIsLoadingList(true);
    setError(null);
    try {
      const files = await listEntryFiles(projectPath);
      setEntries(files);
      setSelectedEntry((prev) => {
        if (prev && files.includes(prev)) {
          return prev;
        }
        setContent(null);
        return null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setEntries([]);
      setSelectedEntry(null);
      setContent(null);
    } finally {
      setIsLoadingList(false);
    }
  }, [projectPath]);

  useEffect(() => {
    let active = true;
    setSelectedEntry(null);
    setContent(null);
    setError(null);

    if (!projectPath) {
      setEntries([]);
      return;
    }

    setIsLoadingList(true);
    listEntryFiles(projectPath)
      .then((files) => {
        if (!active) return;
        setEntries(files);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : String(err));
        setEntries([]);
      })
      .finally(() => {
        if (active) setIsLoadingList(false);
      });

    return () => {
      active = false;
    };
  }, [projectPath]);

  const selectEntry = useCallback(
    async (entryName: string) => {
      setSelectedEntry(entryName);
      setError(null);

      if (!projectPath) {
        setContent(null);
        return;
      }

      setIsLoadingContent(true);
      try {
        const text = await readEntryFile(projectPath, entryName);
        setContent(text);
      } catch (err) {
        setContent(null);
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsLoadingContent(false);
      }
    },
    [projectPath],
  );

  return {
    entries,
    selectedEntry,
    content,
    isLoadingList,
    isLoadingContent,
    error,
    reloadEntries,
    selectEntry,
  };
}