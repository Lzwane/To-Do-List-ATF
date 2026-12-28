// Row types for database/schema.sql. Keep the two in step.

export type List = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
};

export type Item = {
  id: string;
  list_id: string;
  user_id: string;
  text: string;
  done: boolean;
  /** Calendar date as YYYY-MM-DD, or null when the item has no due date. */
  due_date: string | null;
  created_at: string;
};

export type ListSummary = {
  id: string;
  name: string;
  created_at: string;
  open_count: number;
  total_count: number;
};

export type Database = {
  public: {
    Tables: {
      lists: {
        Row: List;
        Insert: { id?: string; name: string };
        Update: { name?: string };
        Relationships: [];
      };
      items: {
        Row: Item;
        Insert: {
          id?: string;
          list_id: string;
          text: string;
          done?: boolean;
          due_date?: string | null;
          created_at?: string;
        };
        Update: { text?: string; done?: boolean; due_date?: string | null };
        Relationships: [];
      };
    };
    Views: {
      list_summaries: { Row: ListSummary; Relationships: [] };
    };
    Functions: Record<string, never>;
  };
};
