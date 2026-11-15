
import { Server, Activity, Clock, CheckCircle2, XCircle } from "lucide-react";

function ServerCard({ server }) {
  const isActive = server.status === "active";

  return (
    <div className="server-card">
      <div className="server-card-top">
        <div className="server-icon">
          <Server size={22} />
        </div>

        <span className={`status-badge ${isActive ? "active" : "inactive"}`}>
          {isActive ? (
            <CheckCircle2 size={14} />
          ) : (
            <XCircle size={14} />
          )}
          {server.status || "unknown"}
        </span>
      </div>

      <h3>{server.name}</h3>
      <p className="server-address">
        {server.host}:{server.port}
      </p>

      <div className="server-card-divider"></div>

      <div className="server-metric">
        <div>
          <Activity size={16} />
          <span>Requests handled</span>
        </div>
        <strong>{server.requests_handled ?? 0}</strong>
      </div>

      <div className="server-metric">
        <div>
          <Clock size={16} />
          <span>Response time</span>
        </div>
        <strong>
          {server.response_time_ms != null
            ? `${server.response_time_ms} ms`
            : "—"}
        </strong>
      </div>
    </div>
  );
}

export default ServerCard;
