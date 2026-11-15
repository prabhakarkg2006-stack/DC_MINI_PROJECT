
import requests
import time
from datetime import datetime
from threading import Lock

from config.settings import WORKER_TIMEOUT


class HealthChecker:

    def __init__(self, servers):
        self.servers = servers
        self.lock = Lock()

    def get_all_servers(self):

        with self.lock:
            return [server.copy() for server in self.servers]

    def get_active_servers(self):

        with self.lock:
            return [
                server for server in self.servers
                if server["status"] == "active"
                and server["enabled"]
            ]

    def get_server_by_id(self, server_id):

        with self.lock:
            for server in self.servers:
                if server["id"] == server_id:
                    return server.copy()

        return None

    def update_server_status(self, server_id, status):

        if status not in ["active", "inactive"]:
            return False

        with self.lock:
            for server in self.servers:

                if server["id"] == server_id:

                    server["enabled"] = status == "active"

                    if not server["enabled"]:
                        server["status"] = "inactive"
                        server["response_time_ms"] = None

                    return True

        return False

    def mark_unavailable(self, server_id):

        with self.lock:
            for server in self.servers:

                if server["id"] == server_id:
                    server["status"] = "inactive"
                    server["response_time_ms"] = None
                    return True

        return False

    def check_server_health(self, server):

        start_time = time.perf_counter()

        try:
            response = requests.get(
                f"{server['url']}/health",
                timeout=WORKER_TIMEOUT
            )

            response.raise_for_status()

            response_time = round(
                (time.perf_counter() - start_time) * 1000,
                2
            )

            with self.lock:
                for item in self.servers:

                    if item["id"] == server["id"]:

                        if item["enabled"]:
                            item["status"] = "active"
                            item["response_time_ms"] = response_time

                        item["last_checked"] = (
                            datetime.now().isoformat()
                        )

            return True

        except requests.RequestException:

            with self.lock:
                for item in self.servers:

                    if item["id"] == server["id"]:
                        item["status"] = "inactive"
                        item["response_time_ms"] = None
                        item["last_checked"] = (
                            datetime.now().isoformat()
                        )

            return False

    def check_all_servers(self):

        servers = self.get_all_servers()

        for server in servers:

            if not server["enabled"]:
                continue

            self.check_server_health(server)

    def get_server_summary(self):

        with self.lock:
            total = len(self.servers)

            active = sum(
                1 for server in self.servers
                if server["status"] == "active"
                and server["enabled"]
            )

        return {
            "total_servers": total,
            "active_servers": active,
            "inactive_servers": total - active
        }

    def record_request(self, server_id):

        with self.lock:
            for server in self.servers:

                if server["id"] == server_id:
                    server["requests_handled"] += 1
                    return True

        return False
