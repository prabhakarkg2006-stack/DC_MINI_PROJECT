
import os
from dotenv import load_dotenv

load_dotenv()

FLASK_HOST = os.getenv("FLASK_HOST", "127.0.0.1")
FLASK_PORT = int(os.getenv("FLASK_PORT", 5000))
FLASK_DEBUG = os.getenv("FLASK_DEBUG", "False").lower() == "true"

HEALTH_CHECK_INTERVAL = int(
    os.getenv("HEALTH_CHECK_INTERVAL", 5)
)

WORKER_TIMEOUT = float(
    os.getenv("WORKER_TIMEOUT", 3)
)

SERVERS = [
    {
        "id": "server-1",
        "name": "Worker Server 1",
        "host": os.getenv("SERVER_1_HOST", "127.0.0.1"),
        "port": int(os.getenv("SERVER_1_PORT", 5001)),
        "url": (
            f"http://{os.getenv('SERVER_1_HOST', '127.0.0.1')}:"
            f"{os.getenv('SERVER_1_PORT', 5001)}"
        ),
        "status": "inactive",
        "enabled": True,
        "requests_handled": 0,
        "response_time_ms": None,
        "last_checked": None
    },
    {
        "id": "server-2",
        "name": "Worker Server 2",
        "host": os.getenv("SERVER_2_HOST", "127.0.0.1"),
        "port": int(os.getenv("SERVER_2_PORT", 5002)),
        "url": (
            f"http://{os.getenv('SERVER_2_HOST', '127.0.0.1')}:"
            f"{os.getenv('SERVER_2_PORT', 5002)}"
        ),
        "status": "inactive",
        "enabled": True,
        "requests_handled": 0,
        "response_time_ms": None,
        "last_checked": None
    },
    {
        "id": "server-3",
        "name": "Worker Server 3",
        "host": os.getenv("SERVER_3_HOST", "127.0.0.1"),
        "port": int(os.getenv("SERVER_3_PORT", 5003)),
        "url": (
            f"http://{os.getenv('SERVER_3_HOST', '127.0.0.1')}:"
            f"{os.getenv('SERVER_3_PORT', 5003)}"
        ),
        "status": "inactive",
        "enabled": True,
        "requests_handled": 0,
        "response_time_ms": None,
        "last_checked": None
    }
]

LOAD_BALANCING_ALGORITHM = "Round Robin"
