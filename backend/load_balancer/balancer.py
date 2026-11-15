
from threading import Lock


class RoundRobinBalancer:

    def __init__(self, health_checker):
        self.health_checker = health_checker
        self.current_index = 0
        self.lock = Lock()

    def select_server(self):

        with self.lock:

            active_servers = (
                self.health_checker.get_active_servers()
            )

            if not active_servers:
                return None

            self.current_index %= len(active_servers)

            selected_server = active_servers[
                self.current_index
            ]

            self.current_index = (
                self.current_index + 1
            ) % len(active_servers)

            return selected_server

    def reset(self):

        with self.lock:
            self.current_index = 0
