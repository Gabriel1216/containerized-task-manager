import React from "react";

export default function StatsBar({ stats }) {
  const items = [
    { key: "total",       label: "Total",       color: "#6366f1" },
    { key: "todo",        label: "To Do",       color: "#94a3b8" },
    { key: "in_progress", label: "In Progress", color: "#f59e0b" },
    { key: "done",        label: "Done",        color: "#10b981" },
  ];

  return (
    <div className="stats-bar">
      {items.map(({ key, label, color }) => (
        <div key={key} className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
          <span className="stat-value" style={{ color }}>{stats[key] ?? 0}</span>
          <span className="stat-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
