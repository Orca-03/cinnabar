// Utility functions 
// get date when batch is created. 
// sort import batch based on date 

export function formatBatchName(isoDate: string): string {
  return `Import Batch ${isoDate.replace(/-/g, "/")}`;
}

export function sortNewestFirst<T extends { date: string }>(batches: T[]): T[] {
  return [...batches].sort((a, b) => b.date.localeCompare(a.date));
}