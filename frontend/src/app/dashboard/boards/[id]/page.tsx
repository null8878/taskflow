"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import {
  ArrowLeft,
  Loader2,
  Plus,
  AlertCircle,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Board, Column as ColumnType, Task, Priority } from "@/types";
import TaskCard from "@/components/TaskCard";
import CreateTaskModal from "@/components/CreateTaskModal";

export default function BoardPage() {
  const params = useParams();
  const router = useRouter();
  const boardId = params.id as string;

  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [activeColumnId, setActiveColumnId] = useState<string>("");
  const [newColumnName, setNewColumnName] = useState("");
  const [showNewColumn, setShowNewColumn] = useState(false);
  const [creatingColumn, setCreatingColumn] = useState(false);

  const fetchBoard = useCallback(async () => {
    try {
      const data = await api.getBoard(boardId);
      const sorted = {
        ...data,
        columns: (data.columns || [])
          .sort((a: ColumnType, b: ColumnType) => a.position - b.position)
          .map((col: ColumnType) => ({
            ...col,
            tasks: (col.tasks || []).sort(
              (a: Task, b: Task) => a.position - b.position
            ),
          })),
      };
      setBoard(sorted);
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to load board");
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;

    if (!board) return;

    const newColumns = board.columns.map((col) => ({
      ...col,
      tasks: [...col.tasks],
    }));

    const sourceCol = newColumns.find(
      (c) => c.id === source.droppableId
    );
    const destCol = newColumns.find(
      (c) => c.id === destination.droppableId
    );

    if (!sourceCol || !destCol) return;

    const [movedTask] = sourceCol.tasks.splice(source.index, 1);
    destCol.tasks.splice(destination.index, 0, movedTask);

    destCol.tasks.forEach((task, idx) => {
      task.position = idx;
    });

    if (source.droppableId !== destination.droppableId) {
      sourceCol.tasks.forEach((task, idx) => {
        task.position = idx;
      });
    }

    setBoard({ ...board, columns: newColumns });

    try {
      await api.moveTask(draggableId, {
        column_id: destination.droppableId,
        position: destination.index,
      });
    } catch {
      fetchBoard();
    }
  };

  const handleCreateColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnName.trim()) return;

    setCreatingColumn(true);
    try {
      await api.createColumn(boardId, {
        name: newColumnName.trim(),
        position: board?.columns?.length || 0,
      });
      setNewColumnName("");
      setShowNewColumn(false);
      await fetchBoard();
    } catch (err: any) {
      setError(err.message || "Failed to create column");
    } finally {
      setCreatingColumn(false);
    }
  };

  const handleDeleteColumn = async (columnId: string) => {
    if (!confirm("Delete this column and all its tasks?")) return;
    try {
      await api.deleteColumn(columnId);
      await fetchBoard();
    } catch (err: any) {
      setError(err.message || "Failed to delete column");
    }
  };

  const handleDeleteBoard = async () => {
    if (!confirm("Delete this board and all its columns and tasks?")) return;
    try {
      await api.deleteBoard(boardId);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to delete board");
    }
  };

  const handleAddTask = (columnId: string) => {
    setActiveColumnId(columnId);
    setShowTaskModal(true);
  };

  const handleTaskCreated = () => {
    setShowTaskModal(false);
    fetchBoard();
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!board) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <AlertCircle className="h-12 w-12 text-gray-600" />
        <p className="text-gray-400">Board not found</p>
        <Link href="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-surface">
      <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-surface-raised hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white">{board.name}</h1>
            <p className="text-xs text-gray-500">
              {board.columns?.reduce(
                (sum, col) => sum + (col.tasks?.length || 0),
                0
              ) || 0}{" "}
              tasks across {board.columns?.length || 0} columns
            </p>
          </div>
        </div>
        <button
          onClick={handleDeleteBoard}
          className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
          title="Delete board"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="mx-6 mt-4 flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
          <button
            onClick={() => setError("")}
            className="ml-auto text-red-400 hover:text-red-300"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex-1 overflow-x-auto p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 items-start">
            {board.columns.map((column) => (
              <div key={column.id} className="flex w-72 flex-shrink-0 flex-col">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-300">
                      {column.name}
                    </h3>
                    <span className="rounded-md bg-surface-overlay px-1.5 py-0.5 text-xs text-gray-500">
                      {column.tasks?.length || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleAddTask(column.id)}
                      className="rounded-md p-1 text-gray-500 transition-colors hover:bg-surface-overlay hover:text-white"
                      title="Add task"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteColumn(column.id)}
                      className="rounded-md p-1 text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
                      title="Delete column"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[200px] flex-1 space-y-2 rounded-xl p-2 transition-colors ${
                        snapshot.isDraggingOver
                          ? "bg-accent/5 ring-1 ring-accent/20"
                          : ""
                      }`}
                    >
                      {column.tasks?.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={provided.draggableProps.style}
                            >
                              <TaskCard
                                task={task}
                                isDragging={snapshot.isDragging}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                <button
                  onClick={() => handleAddTask(column.id)}
                  className="mt-2 flex w-full items-center gap-2 rounded-xl border border-dashed border-surface-border p-3 text-sm text-gray-500 transition-colors hover:border-gray-600 hover:text-gray-300"
                >
                  <Plus className="h-4 w-4" />
                  Add task
                </button>
              </div>
            ))}

            {showNewColumn ? (
              <div className="w-72 flex-shrink-0">
                <form onSubmit={handleCreateColumn} className="card p-4">
                  <input
                    autoFocus
                    type="text"
                    value={newColumnName}
                    onChange={(e) => setNewColumnName(e.target.value)}
                    className="input mb-3"
                    placeholder="Column name..."
                    disabled={creatingColumn}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={creatingColumn || !newColumnName.trim()}
                      className="btn-primary flex items-center gap-1 text-sm"
                    >
                      {creatingColumn ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Plus className="h-3 w-3" />
                      )}
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewColumn(false);
                        setNewColumnName("");
                      }}
                      className="btn-ghost text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <button
                onClick={() => setShowNewColumn(true)}
                className="flex h-10 w-72 flex-shrink-0 items-center justify-center gap-2 rounded-xl border border-dashed border-surface-border text-sm text-gray-500 transition-colors hover:border-gray-600 hover:text-gray-300"
              >
                <Plus className="h-4 w-4" />
                Add column
              </button>
            )}
          </div>
        </DragDropContext>
      </div>

      {showTaskModal && (
        <CreateTaskModal
          columnId={activeColumnId}
          onClose={() => setShowTaskModal(false)}
          onCreated={handleTaskCreated}
        />
      )}
    </div>
  );
}
