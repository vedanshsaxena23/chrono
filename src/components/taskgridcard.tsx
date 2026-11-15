// import React from "react";
import { CheckCircle2, Circle, Calendar, Tag, Trash2, Flag } from "lucide-react";
import { TaskItemComponentProps, STATUS_META, PRIORITY_META } from "../views/tasks";

export default function TaskGridCard({
  task,
  theme,
  onToggleComplete,
  onCycleStatus,
  onDelete,
}: TaskItemComponentProps) {
  const isDone = task.status === "completed";
  const statusInfo = STATUS_META[task.status];
  const priorityInfo = PRIORITY_META[task.priority];

  return (
    <div
      className="group rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-md"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor,
      }}
    >
      <div>
        {/* Card Top Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
            style={{
              backgroundColor: theme.accentSoft,
              color: theme.accent,
            }}
          >
            <Tag className="w-3 h-3" />
            {task.tag}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onCycleStatus(task.id)}
              title="Click to cycle status"
              className="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-opacity hover:opacity-80"
              style={{
                backgroundColor: statusInfo.bg,
                color: statusInfo.color,
              }}
            >
              {statusInfo.label}
            </button>

            <button
              onClick={() => onDelete(task.id)}
              title="Delete task"
              className="p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              style={{ color: theme.textMuted }}
            >
              <Trash2 className="w-3.5 h-3.5 hover:text-red-500" />
            </button>
          </div>
        </div>

        {/* Title & Checkbox */}
        <div className="flex items-start gap-2.5">
          <button
            onClick={() => onToggleComplete(task.id)}
            className="mt-0.5 shrink-0 cursor-pointer"
            style={{ color: isDone ? "#059669" : theme.textMuted }}
          >
            {isDone ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>

          <div>
            <h3
              className={`text-sm font-semibold leading-snug ${
                isDone ? "line-through opacity-60" : ""
              }`}
              style={{ color: theme.textPrimary }}
            >
              {task.title}
            </h3>
            <p
              className="text-xs mt-1.5 line-clamp-2 leading-relaxed"
              style={{ color: theme.textSecondary }}
            >
              {task.description}
            </p>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div
        className="flex items-center justify-between pt-3.5 mt-4 border-t text-xs"
        style={{ borderColor: theme.borderColor }}
      >
        <div className="flex items-center gap-3">
          <span
            className="inline-flex items-center gap-1 font-medium"
            style={{ color: priorityInfo.color }}
          >
            <Flag className="w-3.5 h-3.5" />
            {priorityInfo.label}
          </span>

          <span
            className="inline-flex items-center gap-1"
            style={{ color: theme.textMuted }}
          >
            <Calendar className="w-3.5 h-3.5" />
            {task.dueDate}
          </span>
        </div>

        <span
          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold"
          style={{
            backgroundColor: theme.surfaceBg,
            color: theme.textSecondary,
            border: `1px solid ${theme.borderColor}`,
          }}
        >
          {task.assignee}
        </span>
      </div>
    </div>
  );
}