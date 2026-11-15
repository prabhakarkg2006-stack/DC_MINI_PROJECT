# Distributed Load Balancing System

A web-based Distributed Load Balancing System that distributes incoming client requests across multiple worker servers using the **Round Robin algorithm**. The system provides a dashboard to monitor server status, manage worker servers, and view request statistics.

## Project Overview

This project demonstrates how distributed systems manage incoming workloads by distributing requests across multiple worker servers. A central load balancer selects an available worker server and forwards the request for processing.

The application includes a React dashboard, Python Flask backend, independent worker servers, and an SQLite database for storing request history.

## Features

- **Round Robin Load Balancing:** Distributes incoming requests sequentially among available worker servers.
- **Multiple Worker Servers:** Simulates three independent worker servers.
- **Server Management:** Activate and deactivate worker servers through the dashboard.
- **Health Monitoring:** Checks worker-server availability.
- **Dashboard:** Displays server status and request statistics.
- **Charts:** Visualizes request distribution and worker activity.
- **Request History:** Stores and displays processed request information.
- **SQLite Database:** Maintains request history locally.

## Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Python, Flask |
| Communication | REST API, HTTP |
| Database | SQLite |
| Load Balancing Algorithm | Round Robin |
| API Requests | Axios |
| Charts | Recharts |
| Icons | Lucide React |

## System Architecture

```text
                 Client / User
                       |
                       v
              React Dashboard
                       |
                       v
              Flask Load Balancer
                  Port 5000
                       |
                Round Robin
                       |
          +------------+------------+
          |            |            |
          v            v            v
     Worker 1     Worker 2     Worker 3
     Port 5001    Port 5002    Port 5003
          |            |            |
          +------------+------------+
                       |
                       v
                SQLite Database
                 Request History
```

## Project Structure

```text
Distributed-Load-Balancer/
|
|-- backend/
|   |-- config/
|   |-- database/
|   |-- load_balancer/
|   |-- workers/
|   |-- app.py
|   |-- requirements.txt
|   |-- .env.example
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- package.json
|   |-- package-lock.json
|
|-- .gitignore
|-- README.md
```

## Requirements

Install the following software before running the project:

- Python 3.10 or later
- Node.js and npm
- Git
- Visual Studio Code (recommended)

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Distributed-Load-Balancer
```

### 2. Configure the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file inside the backend folder using `.env.example` as the reference.

### 3. Start Worker Server 1

Open a separate terminal:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python workers\worker_server.py --id server-1 --name "Worker Server 1" --port 5001
```

### 4. Start Worker Server 2

Open another terminal:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python workers\worker_server.py --id server-2 --name "Worker Server 2" --port 5002
```

### 5. Start Worker Server 3

Open another terminal:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python workers\worker_server.py --id server-3 --name "Worker Server 3" --port 5003
```

### 6. Start the Flask load balancer

Open another terminal:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python app.py
```

The backend runs at:

`http://127.0.0.1:5000`

### 7. Start the React frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend health |
| GET | `/api/servers` | Get worker-server information |
| PUT | `/api/servers/<server_id>/status` | Activate or deactivate a worker |
| POST | `/api/dispatch` | Dispatch a request |
| GET | `/api/history` | Retrieve request history |
| GET | `/api/stats` | Retrieve system statistics |

## Load Balancing Algorithm

The system uses the Round Robin algorithm. It selects worker servers sequentially from the available workers.

For example:

```text
Request 1 -> Worker Server 1
Request 2 -> Worker Server 2
Request 3 -> Worker Server 3
Request 4 -> Worker Server 1
Request 5 -> Worker Server 2
```

If a worker server is disabled or unavailable, the load balancer should select another available worker.

## Database

SQLite is used to store request history and related information. The database file is generated locally when the application initializes the database.

Database files are excluded from GitHub.

## Testing

The following areas are intended for project verification:

- Backend connectivity
- Worker-server availability
- Round Robin request distribution
- Worker activation and deactivation
- Request processing and response
- Request history storage
- Dashboard and chart updates
- No-worker failure handling

## Future Enhancements

- Dynamic worker-server registration
- Advanced load balancing algorithms
- Docker-based worker deployment
- Distributed deployment across multiple machines
- Authentication and administrator roles
- More detailed performance monitoring

## Author

**Name:** Your Name  
**Department:** Computer Science and Engineering  
**Course:** Distributed Computing  
**Project:** Distributed Load Balancing System

## License

This project is developed for academic and educational purposes.