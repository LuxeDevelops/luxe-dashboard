export type FieldDef = {
  key: string;
  label: string;
  type: "text" | "longtext" | "number" | "currency" | "date" | "boolean" | "select" | "url" | "phone" | "email";
  options?: string[];
};

export type ItemType = {
  key: string;
  label: string;
  plural_label: string | null;
  icon: string | null;
  color: string | null;
  field_schema: FieldDef[];
  stages: string[];
  is_pipeline: boolean;
  sort_order: number;
};

export type Item = {
  id: string;
  type_key: string;
  title: string;
  stage: string | null;
  address: string | null;
  client_name: string | null;
  client_email: string | null;
  client_phone: string | null;
  scope: string | null;
  contract_amount: number | null;
  start_date: string | null;
  end_date: string | null;
  owner_label: string | null;
  fields: Record<string, any>;
  pinned: boolean;
  archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  item_id: string | null;
  title: string;
  notes: string | null;
  assignee: string | null;
  status: "open" | "in_progress" | "blocked" | "done";
  priority: number;
  due_date: string | null;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Note = {
  id: string;
  item_id: string;
  body: string;
  author: string | null;
  source: string;
  created_at: string;
};

export type Attachment = {
  id: string;
  item_id: string;
  name: string;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
};

export type Filter = { field: string; op: string; value?: any };

export type ViewConfig = {
  source: "items" | "tasks";
  filters?: Filter[];
  sort?: { field: string; dir: "asc" | "desc" }[];
  columns?: string[];
  layout?: "table" | "board" | "cards" | "checklist";
  group_by?: string;
};

export type SavedView = {
  id: string;
  name: string;
  icon: string | null;
  config: ViewConfig;
  in_sidebar: boolean;
  on_home: boolean;
  home_span: number;
  sort_order: number;
  created_by: string;
};
