export enum Priority {
  Urgent = "urgent",
  High = "high",
  Medium = "medium",
  Low = "low",
  None = "none",
}

export interface User {
  id: string;
  email: string;
  username: string;
  created_at: string;
}

export interface Board {
  id: string;
  name: string;
  owner_id: string;
  columns: Column[];
  created_at: string;
  updated_at: string;
}

export interface Column {
  id: string;
  name: string;
  board_id: string;
  position: number;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  column_id: string;
  position: number;
  priority: Priority;
  labels: string[];
  assignee_id: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface CreateBoardData {
  name: string;
}

export interface CreateColumnData {
  name: string;
  position: number;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  priority?: Priority;
  labels?: string[];
  assignee_id?: string | null;
  due_date?: string | null;
}

export interface MoveTaskData {
  column_id: string;
  position: number;
}
