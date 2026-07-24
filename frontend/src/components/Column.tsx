"use client";

import { Droppable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { Column as ColumnType, Task } from "@/types";
import TaskCard from "@/components/TaskCard";

interface ColumnProps {
  column: ColumnType;
  onAddTask: (columnId: string) => void;
}

export default function ColumnComponent({ column, onAddTask }: ColumnProps) {
  return (
    <div className="flex w-72 flex-shrink-0 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-300">
            {column.name}
          </h3>
          <span className="rounded-md bg-surface-overlay px-1.5 py-0.5 text-xs text-gray-500">
            {column.tasks?.length || 0}
          </span>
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
              <TaskCard key={task.id} task={task} isDragging={false} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <button
        onClick={() => onAddTask(column.id)}
        className="mt-2 flex w-full items-center gap-2 rounded-xl border border-dashed border-surface-border p-3 text-sm text-gray-500 transition-colors hover:border-gray-600 hover:text-gray-300"
      >
        <Plus className="h-4 w-4" />
        Add task
      </button>
    </div>
  );
}
