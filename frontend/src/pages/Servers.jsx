
import { useEffect, useState } from "react";
import { Power, RefreshCw, Server } from "lucide-react";

import {
  getServers,
  updateServerStatus,
} from "../services/api";

function Servers() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadServers = async () => {
    try {
      const data = await getServers();
      setServers(data.servers || []);
      setError("");
    } catch (err) {
      setError("Unable to load worker servers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServers();
  }, []);

  const toggleServer = async (server) => {
    const isEnabled = server.enabled !== false;
    const newStatus = isEnabled ? "inactive" : "active";

    try {
      setUpdatingId(server.id);
      setMessage("");
      setError("");

      await updateServerStatus(server.id, newStatus);

      await loadServers();

      setMessage(
        `${server.name} has been set to ${newStatus}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update server status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="loading-screen">Loading servers...</div>;
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Worker Server Management</h2>
          <p>Monitor and control your distributed worker nodes</p>
        </div>

        <button className="refresh-button" onClick={loadServers}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {message && <div className="info-banner">{message}</div>}
      {error && <div className="error-banner">{error}</div>}

      <div className="management-grid">
        {servers.map((server) => {
          const isEnabled = server.enabled !== false;
          const isUpdating = updatingId === server.id;

          return (
            <div className="management-card" key={server.id}>
              <div className="management-card-header">
                <div className="server-icon">
                  <Server size={24} />
                </div>

                <span
                  className={`status-badge ${
                    server.status === "active" ? "active" : "inactive"
                  }`}
                >
                  {server.status}
                </span>
              </div>

              <h3>{server.name}</h3>
              <p>{server.host}:{server.port}</p>

              <div className="management-details">
                <span>Server ID</span>
                <strong>{server.id}</strong>
              </div>

              <div className="management-details">
                <span>Enabled</span>
                <strong>{isEnabled ? "Yes" : "No"}</strong>
              </div>

              <div className="management-details">
                <span>Requests handled</span>
                <strong>{server.requests_handled ?? 0}</strong>
              </div>

              <button
                className={`power-button ${
                  isEnabled ? "deactivate" : "activate"
                }`}
                onClick={() => toggleServer(server)}
                disabled={isUpdating}
              >
                <Power size={17} />
                {isUpdating
                  ? "Updating..."
                  : isEnabled
                    ? "Deactivate Server"
                    : "Activate Server"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Servers;
