"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layout,
  Plus,
  Loader2,
  Kanban,
  FolderOpen,
  AlertCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { Board } from "@/types";
import CreateBoardModal from "@/components/CreateBoardModal";

export default function DashboardPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const data = await api.getBoards();
      setBoards(data);
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to load boards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Boards</h1>
          <p className="mt-1 text-sm text-gray-400">
            Manage your projects and track progress
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Board</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : boards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-surface-border py-20">
          <FolderOpen className="mb-4 h-12 w-12 text-gray-600" />
          <h3 className="mb-1 text-base font-medium text-white">
            No boards yet
          </h3>
          <p className="mb-4 text-sm text-gray-400">
            Create your first board to get started
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Board
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <Link
              key={board.id}
              href={`/dashboard/boards/${board.id}`}
              className="card group cursor-pointer transition-all hover:border-accent/30"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <Kanban className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white group-hover:text-accent">
                    {board.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {board.columns?.reduce(
                      (sum, col) => sum + (col.tasks?.length || 0),
                      0
                    ) || 0}{" "}
                    tasks
                  </p>
                </div>
              </div>
              {board.columns && board.columns.length > 0 && (
                <div className="flex gap-1.5">
                  {board.columns.slice(0, 4).map((col) => (
                    <div
                      key={col.id}
                      className="h-1.5 flex-1 rounded-full bg-surface-border"
                    />
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}

      <CreateBoardModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={(board) => {
          setBoards((prev) => [board, ...prev]);
          setShowCreate(false);
        }}
      />
    </div>
  );
}
