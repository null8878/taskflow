import {
  AuthResponse,
  Board,
  CreateBoardData,
  CreateColumnData,
  CreateTaskData,
  MoveTaskData,
  Task,
  User,
} from "@/types";

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = "http://localhost:8000/api") {
    this.baseURL = baseURL;
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("taskflow_token");
    }
  }

  setToken(token: string): void {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("taskflow_token", token);
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }
    return headers;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const message =
        errorBody.detail || errorBody.message || `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async register(
    email: string,
    username: string,
    password: string
  ): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, username, password }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async getMe(): Promise<User> {
    return this.request<User>("/auth/me");
  }

  async getBoards(): Promise<Board[]> {
    const data = await this.request<{ boards: Board[] }>("/boards");
    return data.boards ?? (data as unknown as Board[]);
  }

  async getBoard(id: string): Promise<Board> {
    return this.request<Board>(`/boards/${id}`);
  }

  async createBoard(data: CreateBoardData): Promise<Board> {
    return this.request<Board>("/boards", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateBoard(id: string, data: Partial<CreateBoardData>): Promise<Board> {
    return this.request<Board>(`/boards/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteBoard(id: string): Promise<void> {
    await this.request(`/boards/${id}`, { method: "DELETE" });
  }

  async createColumn(boardId: string, data: CreateColumnData): Promise<any> {
    return this.request(`/boards/${boardId}/columns`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateColumn(id: string, data: Partial<CreateColumnData>): Promise<any> {
    return this.request(`/columns/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteColumn(id: string): Promise<void> {
    await this.request(`/columns/${id}`, { method: "DELETE" });
  }

  async createTask(columnId: string, data: CreateTaskData): Promise<Task> {
    return this.request<Task>(`/columns/${columnId}/tasks`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateTask(id: string, data: Partial<CreateTaskData>): Promise<Task> {
    return this.request<Task>(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteTask(id: string): Promise<void> {
    await this.request(`/tasks/${id}`, { method: "DELETE" });
  }

  async moveTask(id: string, data: MoveTaskData): Promise<Task> {
    return this.request<Task>(`/tasks/${id}/move`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient();
