import { useCallback, useEffect, useState } from "react";
import { useStatusMessage } from "@/context/statusMessageContext";
import useDebouncedValue from "./useDebouncedValue"; 
import { reloadSearchIndex, searchProject, type SearchFilter, type SearchHit } from "../searchCommands";
import { searchProjectFiles } from "../searchCommands";

const DEBOUNCE_MS = 250;

export default function useSearch(projectPath: string | null, query: string, filter: SearchFilter, isViaEntries: boolean) {
  const { showMessage } = useStatusMessage();
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [isIndexReady, setIsIndexReady] = useState(false);
  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS);
  const { kind, appearsIn, appearsWith } = filter;
  const run = isViaEntries ? searchProjectFiles : searchProject;
  
  if (!projectPath) return;
  run(projectPath, debouncedQuery, { kind, appearsIn, appearsWith })
  
  const reloadIndex = useCallback(async () => {
    if (projectPath === null) return;
    setIsIndexReady(false);
    try {
      await reloadSearchIndex(projectPath);
      setIsIndexReady(true);
    } catch (error) {
      showMessage(String(error), "error");
    }
  }, [projectPath, showMessage]);

  useEffect(() => {
    reloadIndex();
  }, [reloadIndex]);

  useEffect(() => {
    if (projectPath === null || !isIndexReady) return;
    let isCancelled = false;
    searchProject(projectPath, debouncedQuery, { kind, appearsIn, appearsWith })
      .then((list) => {
        if (!isCancelled) setHits(list);
      })
      .catch((error) => showMessage(String(error), "error"));
    return () => {
      isCancelled = true;
    };
  }, [projectPath, isIndexReady, debouncedQuery, kind, appearsIn, appearsWith, showMessage]);

  return { hits, isIndexReady, reloadIndex };
}
