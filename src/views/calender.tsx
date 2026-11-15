import React, { useEffect, useState, useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import listPlugin from "@fullcalendar/react/list";
import monarchPlugin from "@fullcalendar/react/themes/monarch";

type FullCalendarProps = React.ComponentProps<typeof FullCalendar>;
type EventInput = Extract<NonNullable<FullCalendarProps["events"]>, any[]>[number];
type EventClickArg = Parameters<NonNullable<FullCalendarProps["eventClick"]>>[0];

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";

import { ThemeConfig } from "../App";
import { loadTasks, TaskItem, TaskStatus } from "./tasks";
import Loading from "../components/loading";
// Import whatever DB getter/helper you exported in src/services/db.ts (e.g., getDb or initDb)
import { getDb } from "../services/db";

function normalizeEventDate(raw: string): string | null {
  if (!raw || raw === "TBD") return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw;

  const parsed = new Date(`${raw}, ${new Date().getFullYear()}`);
  if (isNaN(parsed.getTime())) return null;

  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const dd = String(parsed.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function Calendar({ theme }: { theme: ThemeConfig }) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initCalendar = async () => {
      setIsLoading(true);
      const data = await loadTasks();
      setTasks(data ?? []);
      setIsLoading(false);
    };

    initCalendar();
  }, []);

  const calendarEvents = useMemo<EventInput[]>(() => {
    return tasks
      .map((task): EventInput | null => {
        const start = normalizeEventDate(task.dueDate);
        if (!start) return null;

        const isDone = task.status === "completed";
        const color = isDone
          ? "#059669"
          : task.priority === "high"
          ? "#dc2626"
          : task.priority === "medium"
          ? theme.accent
          : "#6b7280";

        return {
          id: `task-${task.id}`,
          title: isDone ? `✓ ${task.title}` : task.title,
          start,
          allDay: !start.includes("T"),
          backgroundColor: color,
          borderColor: color,
          textColor: "#ffffff",
          extendedProps: { task },
        };
      })
      .filter((item): item is EventInput => item !== null);
  }, [tasks, theme.accent]);

  const handleEventClick = async (info: EventClickArg) => {
    const task: TaskItem | undefined = info.event.extendedProps?.task;
    if (!task) return;

    const nextStatus: TaskStatus =
      task.status === "completed" ? "todo" : "completed";

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

    try {
      const database = await getDb();
      await database.execute("UPDATE tasks SET status = ? WHERE id = ?", [
        nextStatus,
        task.id,
      ]);
    } catch (err) {
      console.error("Failed to update task status from calendar:", err);
    }
  };

  if (isLoading) {
    return (
      <div
        className="h-full w-full min-h-[65vh] flex items-center justify-center rounded-xl border"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.borderColor,
        }}
      >
        <Loading
          theme={theme}
          label="Loading Calendar"
          sublabel="Syncing scheduled tasks..."
        />
      </div>
    );
  }

  return (
    <div
      className="h-full w-full p-4 rounded-xl border shadow-sm transition-colors duration-200"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.borderColor,
        color: theme.textPrimary,
      }}
    >
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, monarchPlugin]}
        initialView="dayGridMonth"
        colorScheme={theme.id === "dark" ? "dark" : "light"}
        events={calendarEvents}
        eventClick={handleEventClick}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,listWeek",
        }}
        height="100%"
      />
    </div>
  );
}