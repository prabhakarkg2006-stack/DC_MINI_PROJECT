
import { useEffect, useState } from "react";
import { RefreshCw, History } from "lucide-react";

import { getHistory } from "../services/api";

function RequestHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const data = await getHistory(100);
      setHistory(data.history || []);
      setError("");
    } catch (err) {
      setError("Unable to retrieve request history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Request History</h2>
          <p>View previously processed and failed requests</p>
        </div>

        <button className="refresh-button" onClick={loadHistory}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>Request Records</h3>
            <p>{history.length} records displayed</p>
          </div>
          <History size={23} />
        </div>

        {loading ? (
          <div className="empty-message">Loading request history...</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>REQUEST ID</th>
                  <th>WORKER SERVER</th>
                  <th>STATUS</th>
                  <th>RESPONSE TIME</th>
                  <th>TIMESTAMP</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.request_id}>
                    <td className="request-id">
                      {item.request_id?.slice(0, 8)}...
                    </td>

                    <td>
                      {item.server_name || "Not assigned"}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          item.status === "completed"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {item.response_time_ms != null
                        ? `${item.response_time_ms} ms`
                        : "—"}
                    </td>

                    <td>
                      {item.timestamp
                        ? new Date(item.timestamp).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}

                {history.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-message">
                      No request records available yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default RequestHistory;
