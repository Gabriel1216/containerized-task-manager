import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../App";
import { getTasks, createTask, updateTask, deleteTask, getStats } from "../services/api";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import StatsBar from "../components/StatsBar";
import Navbar from "../components/Navbar";

const STATUSES = ["todo", "in_progress", "done"];

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks]     = useState([]);
  const [stats, setStats]     = useState({});
  const [filter, setFilter]   = useState({ status: "", priority: "" });
  const [modal, setModal]     = useState(null); // null | "create" | task object
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [taskRes, statsRes] = await Promise.all([
        getTasks(filter),
        getStats(),
      ]);
      setTasks(taskRes.data.tasks);
      setStats(statsRes.data);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    try {
      if (modal === "create") {
        await createTask(data);
        toast.success("Task created!");
      } else {
        await updateTask(modal.id, data);
        toast.success("Task updated!");
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await deleteTask(id);
      toast.success("Task deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateTask(id, { status });
      load();
    } catch {
      toast.error("Update failed");
    }
  };

  const columns = STATUSES.map((s) => ({
    key: s,
    label: s.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase()),
    tasks: tasks.filter((t) => t.status === s),
  }));

  return (
    <div className="app">
      <Navbar user={user} />
      <main className="main">
        <StatsBar stats={stats} />

        <div className="toolbar">
          <div className="filters">
            <select value={filter.priority} onChange={(e) => setFilter((f) => ({ ...f, priority: e.target.value }))}>
              <option value="">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <button className="btn-primary" onClick={() => setModal("create")}>
            + New Task
          </button>
        </div>

        {loading ? (
          <div className="board-loading"><div className="spinner" /></div>
        ) : (
          <div className="board">
            {columns.map(({ key, label, tasks: col }) => (
              <div key={key} className={`column column--${key}`}>
                <h3 className="column-header">
                  {label} <span className="badge">{col.length}</span>
                </h3>
                <div className="column-body">
                  {col.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={() => setModal(task)}
                      onDelete={() => handleDelete(task.id)}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                  {col.length === 0 && (
                    <p className="empty-col">No tasks here</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {modal && (
        <TaskModal
          task={modal === "create" ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
