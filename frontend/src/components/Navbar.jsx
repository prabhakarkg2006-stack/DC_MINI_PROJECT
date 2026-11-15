
import { Bell, Search, CircleUserRound } from "lucide-react";

function Navbar({ activePage }) {
  return (
    <header className="navbar">
      <div className="navbar-title">
        <h1>{activePage}</h1>
        <p>Monitor and manage your distributed infrastructure</p>
      </div>

      <div className="navbar-actions">
        <div className="system-online">
          <span className="online-dot"></span>
          System Monitoring
        </div>

        <button className="icon-button" title="Notifications">
          <Bell size={19} />
        </button>

        <div className="profile">
          <CircleUserRound size={30} />
          <div>
            <strong>Administrator</strong>
            <span>System Manager</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
