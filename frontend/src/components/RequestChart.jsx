
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function RequestChart({ servers = [] }) {
  const chartData = servers.map((server) => ({
    name: server.server_name || server.name,
    requests: server.requests_handled || 0,
  }));

  return (
    <div className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h3>Request Distribution</h3>
          <p>Requests processed by each worker server</p>
        </div>
        <span className="chart-tag">Round Robin</span>
      </div>

      <div className="chart-area">
        {chartData.length === 0 ? (
          <div className="empty-message">No server data available</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e8edf4" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip />
              <Bar
                dataKey="requests"
                fill="#6259e8"
                radius={[7, 7, 0, 0]}
                barSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default RequestChart;
