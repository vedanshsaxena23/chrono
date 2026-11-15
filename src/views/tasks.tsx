import React, { useState, useMemo, useEffect } from "react";
import { ThemeConfig } from "../App";
import { LayoutGrid, List, Plus, Search, X } from "lucide-react";
import TaskGridCard from "../components/taskgridcard";
import TaskListItem from "../components/tasklistitems";
import { getDb } from "../services/db";
import Loading from "../components/loading";

export type TaskStatus = "todo" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface TaskItem {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    tag: string;
    assignee: string;
}

export interface TaskItemComponentProps {
    task: TaskItem;
    theme: ThemeConfig;
    onToggleComplete: (id: string) => void;
    onCycleStatus: (id: string) => void;
    onDelete: (id: string) => void;
}

export const STATUS_META: Record<TaskStatus, { label: string; color: string; bg: string }> = {
    todo: { label: "To Do", color: "#6b7280", bg: "rgba(107, 114, 128, 0.12)" },
    "in-progress": { label: "In Progress", color: "#d97706", bg: "rgba(217, 119, 6, 0.12)" },
    completed: { label: "Completed", color: "#059669", bg: "rgba(5, 150, 105, 0.12)" },
};

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
    low: { label: "Low", color: "#6b7280" },
    medium: { label: "Medium", color: "#2563eb" },
    high: { label: "High", color: "#dc2626" },
};

export let INITIAL_TASKS: TaskItem[] = [];

export async function loadTasks() {
    try {
        const db = await getDb();
        await db.execute(`
                    CREATE TABLE IF NOT EXISTS tasks (
                        id VARCHAR(64) PRIMARY KEY NOT NULL,
                        title VARCHAR(255) NOT NULL,
                        description TEXT NOT NULL,
                        status VARCHAR(20) NOT NULL DEFAULT 'todo',
                        priority VARCHAR(20) NOT NULL DEFAULT 'medium',
                        due_date VARCHAR(50) NOT NULL DEFAULT 'TBD',
                        tag VARCHAR(50) NOT NULL DEFAULT 'General',
                        assignee VARCHAR(20) NOT NULL DEFAULT 'ME',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
            `);
        const rows: any = await db.select(
            "Select * from tasks;"
        );
        let new_task_list: TaskItem[] = rows.map((row: Record<string, any>) => ({
            id: String(row.id ?? ""),
            title: String(row.title ?? ""),
            description: String(row.description ?? ""),
            status: (row.status as TaskStatus) || "todo",
            priority: (row.priority as TaskPriority) || "medium",
            dueDate: String(row.dueDate ?? row.due_date ?? "TBD"),
            tag: String(row.tag ?? "General"),
            assignee: String(row.assignee ?? "ME"),
        }));
        return new_task_list;        
    } catch (err) {
        console.log("Error occured while laoding tasks", err);
        return 
    }
}

export default function Tasks({ theme }: { theme: ThemeConfig }) {
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const firstSteps = async () => {
            setLoading(true);
            const loadedTasks =  await loadTasks();
            await new Promise(resolve => setTimeout(resolve, 3000));
            setTasks(loadedTasks ?? []);
            setLoading(false);
        }
        firstSteps();
    }, []);

    const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
    const [priorityFilter, setPriorityFilter] = useState<"all" | TaskPriority>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    // New task form state
    const [newTitle, setNewTitle] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [newPriority, setNewPriority] = useState<TaskPriority>("medium");
    const [newTag, setNewTag] = useState("General");
    const [newDueDate, setNewDueDate] = useState("Nov 24");

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesStatus = statusFilter === "all" || task.status === statusFilter;
            const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                task.title.toLowerCase().includes(q) ||
                task.description.toLowerCase().includes(q) ||
                task.tag.toLowerCase().includes(q);
            return matchesStatus && matchesPriority && matchesSearch;
        });
    }, [tasks, statusFilter, priorityFilter, searchQuery]);

    const counts = useMemo(() => {
        return {
            all: tasks.length,
            todo: tasks.filter((t) => t.status === "todo").length,
            "in-progress": tasks.filter((t) => t.status === "in-progress").length,
            completed: tasks.filter((t) => t.status === "completed").length,
        };
    }, [tasks]);

    const toggleComplete = (id: string) => {
        setTasks((prev) =>
            prev.map((task) =>
                task.id === id
                    ? { ...task, status: task.status === "completed" ? "todo" : "completed" }
                    : task
            )
        );
    };

    const cycleStatus = (id: string) => {
        const order: TaskStatus[] = ["todo", "in-progress", "completed"];
        setTasks((prev) =>
            prev.map((task) => {
                if (task.id !== id) return task;
                const nextIndex = (order.indexOf(task.status) + 1) % order.length;
                return { ...task, status: order[nextIndex] };
            })
        );
    };

    const deleteTask = (id: string) => {
        setTasks((prev) => prev.filter((task) => task.id !== id));
    };

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim()) return;

        const created: TaskItem = {
            id: Date.now().toString(),
            title: newTitle.trim(),
            description: newDescription.trim() || "No additional details provided.",
            status: "todo",
            priority: newPriority,
            dueDate: newDueDate || "TBD",
            tag: newTag.trim() || "General",
            assignee: "ME",
        };

        setTasks((prev) => [created, ...prev]);
        setNewTitle("");
        setNewDescription("");
        setNewPriority("medium");
        setNewTag("General");
        setIsModalOpen(false);
    };

    return (
        <div
            className="min-h-full w-full p-6 transition-colors duration-200"
            style={{
                backgroundColor: theme.surfaceBg,
                color: theme.textPrimary,
            }}
        >
            {/* Header Row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
                <div>
                    <h1
                        className="text-2xl font-semibold tracking-tight"
                        style={{ color: theme.textPrimary }}
                    >
                        Tasks
                    </h1>
                    <p className="text-sm mt-0.5" style={{ color: theme.textSecondary }}>
                        {counts.completed} of {counts.all} tasks completed
                    </p>
                </div>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90 cursor-pointer self-start sm:self-auto"
                    style={{ backgroundColor: theme.accent }}
                >
                    <Plus className="w-4 h-4" />
                    New Task
                </button>
            </div>

            {/* Filter & View Controls Bar */}
            <div
                className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 p-3 rounded-2xl border mb-6"
                style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                }}
            >
                {/* Status Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5">
                    {(["all", "todo", "in-progress", "completed"] as const).map((tab) => {
                        const active = statusFilter === tab;
                        const label =
                            tab === "all"
                                ? "All"
                                : tab === "todo"
                                    ? "To Do"
                                    : tab === "in-progress"
                                        ? "In Progress"
                                        : "Completed";

                        return (
                            <button
                                key={tab}
                                onClick={() => setStatusFilter(tab)}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5"
                                style={{
                                    backgroundColor: active ? theme.accentSoft : "transparent",
                                    color: active ? theme.accent : theme.textSecondary,
                                }}
                            >
                                <span>{label}</span>
                                <span
                                    className="px-1.5 py-0.5 rounded-full text-[11px]"
                                    style={{
                                        backgroundColor: active ? theme.accent : theme.surfaceBg,
                                        color: active ? "#ffffff" : theme.textMuted,
                                    }}
                                >
                                    {counts[tab]}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search, Priority & View Toggle */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <div
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border flex-1 sm:flex-initial sm:w-56"
                        style={{
                            backgroundColor: theme.surfaceBg,
                            borderColor: theme.borderColor,
                        }}
                    >
                        <Search className="w-3.5 h-3.5 shrink-0" style={{ color: theme.textMuted }} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search tasks..."
                            className="bg-transparent text-xs outline-none w-full"
                            style={{ color: theme.textPrimary }}
                        />
                    </div>

                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value as "all" | TaskPriority)}
                        className="px-3 py-1.5 rounded-xl border text-xs outline-none cursor-pointer"
                        style={{
                            backgroundColor: theme.surfaceBg,
                            borderColor: theme.borderColor,
                            color: theme.textSecondary,
                        }}
                    >
                        <option value="all">All Priorities</option>
                        <option value="high">High Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="low">Low Priority</option>
                    </select>

                    <div
                        className="flex items-center p-1 rounded-xl border"
                        style={{
                            backgroundColor: theme.surfaceBg,
                            borderColor: theme.borderColor,
                        }}
                    >
                        <button
                            onClick={() => setViewMode("grid")}
                            title="Grid view"
                            className="p-1.5 rounded-lg transition-colors cursor-pointer"
                            style={{
                                backgroundColor: viewMode === "grid" ? theme.cardBg : "transparent",
                                color: viewMode === "grid" ? theme.accent : theme.textMuted,
                                boxShadow: viewMode === "grid" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                            }}
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            title="List view"
                            className="p-1.5 rounded-lg transition-colors cursor-pointer"
                            style={{
                                backgroundColor: viewMode === "list" ? theme.cardBg : "transparent",
                                color: viewMode === "list" ? theme.accent : theme.textMuted,
                                boxShadow: viewMode === "list" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                            }}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Empty State or Active View */}
            {!loading ? (filteredTasks.length === 0 ? (
                <div
                    className="rounded-2xl border p-12 text-center"
                    style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                    }}
                >
                    <p className="text-sm font-medium" style={{ color: theme.textPrimary }}>
                        No matching tasks found
                    </p>
                    <p className="text-xs mt-1" style={{ color: theme.textMuted }}>
                        Try clearing your filters or create a new task to get started.
                    </p>
                </div>
            ) : viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredTasks.map((task) => (
                        <TaskGridCard
                            key={task.id}
                            task={task}
                            theme={theme}
                            onToggleComplete={toggleComplete}
                            onCycleStatus={cycleStatus}
                            onDelete={deleteTask}
                        />
                    ))}
                </div>
            ) : (
                <div
                    className="rounded-2xl border overflow-hidden"
                    style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                    }}
                >
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr
                                    className="border-b text-[11px] uppercase tracking-wider font-semibold"
                                    style={{
                                        backgroundColor: theme.surfaceBg,
                                        borderColor: theme.borderColor,
                                        color: theme.textMuted,
                                    }}
                                >
                                    <th className="py-3 px-4">Task</th>
                                    <th className="py-3 px-4">Tag</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Priority</th>
                                    <th className="py-3 px-4">Due Date</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ borderColor: theme.borderColor }}>
                                {filteredTasks.map((task) => (
                                    <TaskListItem
                                        key={task.id}
                                        task={task}
                                        theme={theme}
                                        onToggleComplete={toggleComplete}
                                        onCycleStatus={cycleStatus}
                                        onDelete={deleteTask}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )) : (
                    <Loading theme = {theme}/>
            )}

            {/* New Task Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div
                        className="w-full max-w-md rounded-2xl border p-6 shadow-xl"
                        style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.borderColor,
                            color: theme.textPrimary,
                        }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold">Create New Task</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-1 rounded-lg cursor-pointer"
                                style={{ color: theme.textMuted }}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddTask} className="space-y-4">
                            <div>
                                <label
                                    className="block text-xs font-medium mb-1"
                                    style={{ color: theme.textSecondary }}
                                >
                                    Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    placeholder="e.g., Finalize sidebar glassmorphism"
                                    className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                                    style={{
                                        backgroundColor: theme.surfaceBg,
                                        borderColor: theme.borderColor,
                                        color: theme.textPrimary,
                                    }}
                                />
                            </div>

                            <div>
                                <label
                                    className="block text-xs font-medium mb-1"
                                    style={{ color: theme.textSecondary }}
                                >
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={newDescription}
                                    onChange={(e) => setNewDescription(e.target.value)}
                                    placeholder="Add context or acceptance criteria..."
                                    className="w-full px-3 py-2 rounded-xl border text-sm outline-none resize-none"
                                    style={{
                                        backgroundColor: theme.surfaceBg,
                                        borderColor: theme.borderColor,
                                        color: theme.textPrimary,
                                    }}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label
                                        className="block text-xs font-medium mb-1"
                                        style={{ color: theme.textSecondary }}
                                    >
                                        Priority
                                    </label>
                                    <select
                                        value={newPriority}
                                        onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none"
                                        style={{
                                            backgroundColor: theme.surfaceBg,
                                            borderColor: theme.borderColor,
                                            color: theme.textPrimary,
                                        }}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        className="block text-xs font-medium mb-1"
                                        style={{ color: theme.textSecondary }}
                                    >
                                        Tag
                                    </label>
                                    <input
                                        type="text"
                                        value={newTag}
                                        onChange={(e) => setNewTag(e.target.value)}
                                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none"
                                        style={{
                                            backgroundColor: theme.surfaceBg,
                                            borderColor: theme.borderColor,
                                            color: theme.textPrimary,
                                        }}
                                    />
                                </div>

                                <div>
                                    <label
                                        className="block text-xs font-medium mb-1"
                                        style={{ color: theme.textSecondary }}
                                    >
                                        Due Date
                                    </label>
                                    <input
                                        type="text"
                                        value={newDueDate}
                                        onChange={(e) => setNewDueDate(e.target.value)}
                                        className="w-full px-2.5 py-2 rounded-xl border text-xs outline-none"
                                        style={{
                                            backgroundColor: theme.surfaceBg,
                                            borderColor: theme.borderColor,
                                            color: theme.textPrimary,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-medium border cursor-pointer"
                                    style={{
                                        borderColor: theme.borderColor,
                                        color: theme.textSecondary,
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-xl text-xs font-medium text-white cursor-pointer"
                                    style={{ backgroundColor: theme.accent }}
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}