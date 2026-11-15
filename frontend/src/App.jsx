
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Servers from "./pages/Servers";
import RequestHistory from "./pages/RequestHistory";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "Servers":
        return <Servers />;

      case "Request History":
        return <RequestHistory />;

      case "Dashboard":
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-layout">
        <Navbar activePage={activePage} />

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
