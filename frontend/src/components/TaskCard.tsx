"use client";

import { Task, Priority } from "@/types";
import { cn } from "@/lib/utils";

const priorityConfig: Record<
  Priority,
  { label: string; color: string; bg: string }
> = {
  [Priority.Urgent]: {
    label: "Urgent",
    color: "text-red-400",
    bg: "bg-red-500/10",
  },
  [Priority.High]: {
    label: "High",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  [Priority.Medium]: {
    label: "Medium",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  [Priority.Low]: {
    label: "Low",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  [Priority.None]: {
    label: "None",
    color: "text-gray-500",
    bg: "bg-gray-500/10",
  },
};

const labelColors: Record<string, string> = {
  bug: "bg-red-500",
  feature: "bg-green-500",
  improvement: "bg-blue-500",
  design: "bg-purple-500",
  docs: "bg-yellow-500",
  backend: "bg-orange-500",
  frontend: "bg-cyan-500",
  urgent: "bg-red-500",
};

interface TaskCardProps {
  task: Task;
  isDragging: boolean;
}

export default function TaskCard({ task, isDragging }: TaskCardProps) {
  const priority = priorityConfig[task.priority] || priorityConfig[Priority.None];

  return (
    <div
      className={cn(
        "rounded-xl border border-surface-border bg-surface-raised p-4 transition-all",
        isDragging &&
          "border-accent/30 shadow-lg shadow-accent/5 ring-1 ring-accent/20"
      )}
    >
      {task.labels && task.labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {task.labels.map((label) => (
            <span
              key={label}
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium text-white/90",
                labelColors[label.toLowerCase()] || "bg-gray-600"
              )}
            >
              {label}
            </span>
          ))}
        </div>
      )}

      <h4 className="mb-1 text-sm font-medium text-white leading-snug">
        {task.title}
      </h4>

      {task.description && (
        <p className="mb-3 text-xs text-gray-500 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        <span
          className={cn(
            "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium",
            priority.bg,
            priority.color
          )}
        >
          {priority.label}
        </span>

        {task.assignee_id && (
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20 text-[10px] font-semibold text-accent">
            {task.assignee_id.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {task.due_date && (
        <div className="mt-2 text-[10px] text-gray-500">
          Due{" "}
          {new Date(task.due_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </div>
      )}
    </div>
  );
}
