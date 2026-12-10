export type OutputBatchData = {
  id: string;
  createdAt: string;
  groups: OutputGroupData[];
};

export type OutputGroupData = {
  name: string;
  entities: OutputEntityData[];
};

export type OutputEntityData = {
  id: string;
  names: string[];
  status: string;
  source_ids: string[];
};