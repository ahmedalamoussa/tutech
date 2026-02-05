// ============================================================================
// AGENT LOGS PAGE - View all agent activity
// ============================================================================

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase, AgentLog, User } from "../App";

interface AgentLogsPageProps {
  user: User;
}

export default function AgentLogsPage({ user }: AgentLogsPageProps) {
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AgentLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState("all");
  const [selectedAction, setSelectedAction] = useState("all");

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, selectedAgent, selectedAction]);

  async function loadLogs() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("agent_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error("Error loading logs:", error);
    } finally {
      setLoading(false);
    }
  }

  function filterLogs() {
    let filtered = logs;

    if (selectedAgent !== "all") {
      filtered = filtered.filter((log) => log.agent_name === selectedAgent);
    }

    if (selectedAction !== "all") {
      filtered = filtered.filter((log) => log.action_type === selectedAction);
    }

    setFilteredLogs(filtered);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.reload();
  }

  const agents = ["all", ...new Set(logs.map((log) => log.agent_name))];
  const actions = ["all", ...new Set(logs.map((log) => log.action_type))];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Navbar */}
      <div className="navbar">
        <a href="/" className="navbar-brand">
          🛍️ TUTECH Admin
        </a>
        <div className="navbar-links">
          <Link to="/admin/dashboard">📈 Dashboard</Link>
          <span>{user.email}</span>
          <button onClick={handleLogout} className="button button-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <h1 className="card-title">📊 Agent Activity Logs</h1>
          <p style={{ color: "var(--text-light)" }}>
            Total logs: {logs.length} | Showing: {filteredLogs.length}
          </p>
        </div>

        {/* Filters */}
        <div className="card">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
                Filter by Agent
              </label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                style={{
                  padding: "0.5rem",
                  borderRadius: "4px",
                  border: "1px solid #bdc3c7",
                  width: "100%",
                }}
              >
                {agents.map((agent) => (
                  <option key={agent} value={agent}>
                    {agent === "all" ? "All Agents" : agent}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>
                Filter by Action
              </label>
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                style={{
                  padding: "0.5rem",
                  borderRadius: "4px",
                  border: "1px solid #bdc3c7",
                  width: "100%",
                }}
              >
                {actions.map((action) => (
                  <option key={action} value={action}>
                    {action === "all" ? "All Actions" : action}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button
                onClick={loadLogs}
                className="button button-secondary"
                style={{ marginTop: "1.65rem", width: "100%" }}
              >
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="card">
          {filteredLogs.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--text-light)" }}>
              No logs found matching the filters
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Agent</th>
                    <th>Action</th>
                    <th>Message</th>
                    <th>Metadata</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <span className="badge badge-primary">{log.agent_name}</span>
                      </td>
                      <td>
                        <span className="badge badge-warning">{log.action_type}</span>
                      </td>
                      <td style={{ maxWidth: "300px" }}>
                        <span style={{ fontSize: "0.9rem" }}>{log.message}</span>
                      </td>
                      <td>
                        <details>
                          <summary style={{ cursor: "pointer", color: "#e74c3c" }}>
                            View
                          </summary>
                          <pre
                            style={{
                              background: "#f5f5f5",
                              padding: "0.5rem",
                              borderRadius: "4px",
                              marginTop: "0.5rem",
                              fontSize: "0.75rem",
                              maxHeight: "150px",
                              overflowY: "auto",
                            }}
                          >
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </details>
                      </td>
                      <td style={{ fontSize: "0.85rem" }}>
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="card">
          <h2 style={{ marginBottom: "1rem" }}>📈 Activity Summary</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "1rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-light)" }}>
                Price Ninja Runs
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {logs.filter((l) => l.agent_name === "price_ninja" && l.action_type === "comparison_run").length}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-light)" }}>
                Price Alerts
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {logs.filter((l) => l.agent_name === "price_ninja" && l.action_type === "email_sent").length}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-light)" }}>
                Recovery Scans
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {logs.filter((l) => l.agent_name === "client_recovery" && l.action_type === "scan_complete").length}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-light)" }}>
                Emails Sent
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                {logs.filter((l) => l.agent_name === "client_recovery" && l.action_type === "message_sent").length}
              </div>
            </div>
          </div>
        </div>

        {/* Back to Dashboard */}
        <div style={{ textAlign: "center", margin: "2rem 0" }}>
          <Link to="/admin/dashboard" className="button button-primary">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
