
import {
  LayoutDashboard,
  Server,
  History,
  Network,
  Activity,
} from "lucide-react";

function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Servers", icon: Server },
    { name: "Request History", icon: History },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Network size={24} />
        </div>
        <div>
          <h2>LoadMaster</h2>
          <span>Distributed Systems</span>
        </div>
      </div>

      <div className="sidebar-label">MAIN MENU</div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="system-status-icon">
          <Activity size={18} />
        </div>
        <div>
          <strong>System Monitor</strong>
          <span>Real-time monitoring</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
