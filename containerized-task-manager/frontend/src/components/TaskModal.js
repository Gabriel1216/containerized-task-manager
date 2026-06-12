import React, { useState } from "react";

export default function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState({
    title:       task?.title       || "",
    description: task?.description || "",
    status:      task?.status      || "todo",
    priority:    task?.priority    || "medium",
    due_date:    task?.due_date    ? task.due_date.slice(0, 10) : "",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.due_date) delete payload.due_date;
    onSave(payload);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? "Edit Task" : "New Task"}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            Title *
            <input
              value={form.title} onChange={set("title")}
              placeholder="What needs to be done?" required autoFocus
            />
          </label>
          <label>
            Description
            <textarea
              value={form.description} onChange={set("description")}
              placeholder="Optional details…" rows={3}
            />
          </label>
          <div className="form-row">
            <label>
              Status
              <select value={form.status} onChange={set("status")}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </label>
            <label>
              Priority
              <select value={form.priority} onChange={set("priority")}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
          </div>
          <label>
            Due date
            <input type="date" value={form.due_date} onChange={set("due_date")} />
          </label>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">
              {task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
