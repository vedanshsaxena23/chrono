// import React from "react";
import { CheckCircle2, Circle, Clock, Trash2, Flag } from "lucide-react";
import { TaskItemComponentProps, STATUS_META, PRIORITY_META } from "../views/tasks";

export default function TaskListItem({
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
    <tr
      className="group transition-colors"
      style={{ borderColor: theme.borderColor }}
    >
      <td className="py-3.5 px-4 max-w-md">
        <div className="flex items-start gap-3">
          <button
            onClick={() => onToggleComplete(task.id)}
            className="mt-0.5 shrink-0 cursor-pointer"
            style={{ color: isDone ? "#059669" : theme.textMuted }}
          >
            {isDone ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Circle className="w-4 h-4" />
            )}
          </button>
          <div>
            <div
              className={`text-sm font-medium ${
                isDone ? "line-through opacity-60" : ""
              }`}
              style={{ color: theme.textPrimary }}
            >
              {task.title}
            </div>
            <div
              className="text-xs truncate max-w-sm mt-0.5"
              style={{ color: theme.textSecondary }}
            >
              {task.description}
            </div>
          </div>
        </div>
      </td>

      <td className="py-3.5 px-4 whitespace-nowrap">
        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-medium"
          style={{
            backgroundColor: theme.accentSoft,
            color: theme.accent,
          }}
        >
          {task.tag}
        </span>
      </td>

      <td className="py-3.5 px-4 whitespace-nowrap">
        <button
          onClick={() => onCycleStatus(task.id)}
          title="Click to cycle status"
          className="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
          style={{
            backgroundColor: statusInfo.bg,
            color: statusInfo.color,
          }}
        >
          {statusInfo.label}
        </button>
      </td>

      <td className="py-3.5 px-4 whitespace-nowrap">
        <span
          className="inline-flex items-center gap-1 text-xs font-medium"
          style={{ color: priorityInfo.color }}
        >
          <Flag className="w-3.5 h-3.5" />
          {priorityInfo.label}
        </span>
      </td>

      <td
        className="py-3.5 px-4 whitespace-nowrap text-xs"
        style={{ color: theme.textSecondary }}
      >
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" style={{ color: theme.textMuted }} />
          {task.dueDate}
        </span>
      </td>

      <td className="py-3.5 px-4 whitespace-nowrap text-right">
        <button
          onClick={() => onDelete(task.id)}
          title="Delete task"
          className="p-1.5 rounded-lg transition-colors cursor-pointer"
          style={{ color: theme.textMuted }}
        >
          <Trash2 className="w-4 h-4 hover:text-red-500" />
        </button>
      </td>
    </tr>
  );
}