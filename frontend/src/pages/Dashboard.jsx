
import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Server,
  XCircle,
  RefreshCw,
} from "lucide-react";

import {
  getServers,
  getStats,
} from "../services/api";

import ServerCard from "../components/ServerCard";
import RequestChart from "../components/RequestChart";
import ServerTable from "../components/ServerTable";
import RequestDispatcher from "../components/RequestDispatcher";

function Dashboard() {
  const [servers, setServers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const [serverData, statsData] = await Promise.all([
        getServers(),
        getStats(),
      ]);

      setServers(serverData.servers || []);
      setStats(statsData);
      setError("");
    } catch (err) {
      setError("Unable to connect to the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(loadDashboard, 5000);

    return () => clearInterval(interval);
  }, []);

  const activeServers = servers.filter(
    (server) => server.status === "active"
  ).length;

  const summaryCards = [
    {
      title: "Total Requests",
      value: stats.total_requests ?? 0,
      icon: Activity,
      color: "purple",
    },
    {
      title: "Completed Requests",
      value: stats.completed_requests ?? 0,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Failed Requests",
      value: stats.failed_requests ?? 0,
      icon: XCircle,
      color: "red",
    },
    {
      title: "Active Servers",
      value: `${activeServers}/${servers.length}`,
      icon: Server,
      color: "blue",
    },
  ];

  if (loading) {
    return <div className="loading-screen">Loading dashboard...</div>;
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Infrastructure Overview</h2>
          <p>Live performance and workload monitoring</p>
        </div>

        <button className="refresh-button" onClick={loadDashboard}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="summary-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="summary-card" key={card.title}>
              <div className={`summary-icon ${card.color}`}>
                <Icon size={23} />
              </div>
              <div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <RequestDispatcher />

      <div className="section-heading">
        <div>
          <h2>Worker Servers</h2>
          <p>Health and performance of distributed nodes</p>
        </div>
      </div>

      <div className="server-grid">
        {servers.map((server) => (
          <ServerCard key={server.id} server={server} />
        ))}
      </div>

      <div className="dashboard-bottom-grid">
        <RequestChart servers={stats.server_statistics || []} />

        <div className="panel algorithm-panel">
          <div className="algorithm-icon">
            <Activity size={25} />
          </div>

          <h3>Load Balancing Algorithm</h3>
          <h2>{stats.algorithm || "Round Robin"}</h2>

          <p>
            Incoming requests are distributed sequentially among
            available worker servers.
          </p>

          <div className="algorithm-status">
            <span className="online-dot"></span>
            Algorithm configured
          </div>
        </div>
      </div>

      <ServerTable servers={servers} />
    </div>
  );
}

export default Dashboard;
