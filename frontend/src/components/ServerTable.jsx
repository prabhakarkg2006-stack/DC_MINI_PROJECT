
import { Server } from "lucide-react";

function ServerTable({ servers = [] }) {
  return (
    <div className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h3>Worker Server Overview</h3>
          <p>Current status of all worker nodes</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>SERVER</th>
              <th>ADDRESS</th>
              <th>STATUS</th>
              <th>REQUESTS</th>
              <th>RESPONSE TIME</th>
            </tr>
          </thead>

          <tbody>
            {servers.map((server) => (
              <tr key={server.id}>
                <td>
                  <div className="table-server-name">
                    <div className="small-server-icon">
                      <Server size={16} />
                    </div>
                    <strong>{server.name}</strong>
                  </div>
                </td>

                <td>{server.host}:{server.port}</td>

                <td>
                  <span
                    className={`status-badge ${
                      server.status === "active" ? "active" : "inactive"
                    }`}
                  >
                    {server.status}
                  </span>
                </td>

                <td>{server.requests_handled ?? 0}</td>

                <td>
                  {server.response_time_ms != null
                    ? `${server.response_time_ms} ms`
                    : "—"}
                </td>
              </tr>
            ))}

            {servers.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-message">
                  No worker servers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ServerTable;
