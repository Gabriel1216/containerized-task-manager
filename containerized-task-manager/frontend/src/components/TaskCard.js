import React from "react";
import { format } from "date-fns";

const PRIORITY_COLORS = { high: "#ef4444", medium: "#f59e0b", low: "#10b981" };

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const next = { todo: "in_progress", in_progress: "done", done: "todo" };
  const nextLabel = { todo: "▶ Start", in_progress: "✓ Complete", done: "↺ Reopen" };

  return (
    <div className={`task-card task-card--${task.priority}`}>
      <div className="task-card__header">
        <span
          className="task-priority-dot"
          title={task.priority}
          style={{ background: PRIORITY_COLORS[task.priority] }}
        />
        <span className="task-title">{task.title}</span>
        <div className="task-actions">
          <button className="icon-btn" onClick={onEdit} title="Edit">✏️</button>
          <button className="icon-btn icon-btn--danger" onClick={onDelete} title="Delete">🗑</button>
        </div>
      </div>
      {task.description && (
        <p className="task-desc">{task.description}</p>
      )}
      {task.due_date && (
        <p className="task-due">
          📅 {format(new Date(task.due_date), "MMM d, yyyy")}
        </p>
      )}
      <div className="task-card__footer">
        <button
          className="btn-move"
          onClick={() => onStatusChange(task.id, next[task.status])}
        >
          {nextLabel[task.status]}
        </button>
      </div>
    </div>
  );
}
