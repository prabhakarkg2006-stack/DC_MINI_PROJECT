
import time
from datetime import datetime
from threading import Thread
from uuid import uuid4

import requests
from flask import Flask, jsonify, request
from flask_cors import CORS

from config.settings import (
    FLASK_HOST,
    FLASK_PORT,
    FLASK_DEBUG,
    HEALTH_CHECK_INTERVAL,
    WORKER_TIMEOUT,
    SERVERS,
    LOAD_BALANCING_ALGORITHM,
)
from database.db import (
    initialize_database,
    save_request,
    get_request_history,
    get_database_stats,
)
from load_balancer.health_checker import HealthChecker
from load_balancer.balancer import RoundRobinBalancer


app = Flask(__name__)
CORS(app)

health_checker = HealthChecker(SERVERS)
load_balancer = RoundRobinBalancer(health_checker)


def current_timestamp():
    return datetime.now().isoformat(timespec="seconds")


def health_monitor():
    """Periodically check the health of enabled worker servers."""
    while True:
        health_checker.check_all_servers()
        time.sleep(HEALTH_CHECK_INTERVAL)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Distributed Load Balancing System API",
        "status": "running",
        "algorithm": LOAD_BALANCING_ALGORITHM,
    })


@app.route("/api/health", methods=["GET"])
def api_health():
    return jsonify({
        "success": True,
        "message": "Load balancer is running",
        "servers": health_checker.get_server_summary(),
    })


@app.route("/api/servers", methods=["GET"])
def get_servers():
    return jsonify({
        "success": True,
        "servers": health_checker.get_all_servers(),
    })


@app.route("/api/servers/<server_id>/status", methods=["PUT"])
def change_server_status(server_id):
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")

    if new_status not in ["active", "inactive"]:
        return jsonify({
            "success": False,
            "message": "Status must be active or inactive",
        }), 400

    updated = health_checker.update_server_status(
        server_id,
        new_status,
    )

    if not updated:
        return jsonify({
            "success": False,
            "message": "Worker server not found",
        }), 404

    if new_status == "active":
        server = health_checker.get_server_by_id(server_id)
        if server:
            health_checker.check_server_health(server)

    return jsonify({
        "success": True,
        "message": f"{server_id} status changed to {new_status}",
        "servers": health_checker.get_all_servers(),
    })


@app.route("/api/dispatch", methods=["POST"])
def dispatch_request():
    data = request.get_json(silent=True) or {}
    payload = data.get("payload", {})

    if not isinstance(payload, dict):
        return jsonify({
            "success": False,
            "message": "Payload must be a JSON object",
        }), 400

    request_id = str(uuid4())
    attempted_servers = set()
    all_servers = health_checker.get_all_servers()
    last_error = "No active worker servers are available"

    for _ in range(len(all_servers)):
        selected_server = load_balancer.select_server()

        if not selected_server:
            break

        server_id = selected_server["id"]

        if server_id in attempted_servers:
            break

        attempted_servers.add(server_id)
        start_time = time.perf_counter()

        try:
            worker_response = requests.post(
                f"{selected_server['url']}/process",
                json={
                    "request_id": request_id,
                    "payload": payload,
                },
                timeout=WORKER_TIMEOUT,
            )

            worker_response.raise_for_status()
            response_data = worker_response.json()

            response_time_ms = round(
                (time.perf_counter() - start_time) * 1000,
                2,
            )

            timestamp = current_timestamp()

            health_checker.record_request(server_id)

            save_request(
                request_id=request_id,
                server_id=server_id,
                server_name=selected_server["name"],
                server_port=selected_server["port"],
                status="completed",
                response_time_ms=response_time_ms,
                timestamp=timestamp,
                payload=payload,
                response_data=response_data,
            )

            return jsonify({
                "success": True,
                "message": "Request processed successfully",
                "request_id": request_id,
                "server_id": server_id,
                "server_name": selected_server["name"],
                "server_port": selected_server["port"],
                "response_time_ms": response_time_ms,
                "timestamp": timestamp,
                "worker_response": response_data,
            })

        except (requests.RequestException, ValueError) as error:
            last_error = str(error)
            health_checker.mark_unavailable(server_id)

    timestamp = current_timestamp()

    save_request(
        request_id=request_id,
        server_id=None,
        server_name=None,
        server_port=None,
        status="failed",
        response_time_ms=None,
        timestamp=timestamp,
        error_message=last_error,
        payload=payload,
    )

    return jsonify({
        "success": False,
        "message": "Request could not be processed by any worker",
        "request_id": request_id,
        "error": last_error,
    }), 502


@app.route("/api/history", methods=["GET"])
def request_history():
    try:
        limit = int(request.args.get("limit", 100))
        limit = max(1, min(limit, 1000))
    except (TypeError, ValueError):
        limit = 100

    history = get_request_history(limit)

    return jsonify({
        "success": True,
        "count": len(history),
        "history": history,
    })


@app.route("/api/stats", methods=["GET"])
def get_stats():
    database_stats = get_database_stats()
    server_summary = health_checker.get_server_summary()

    database_server_stats = {
        item["server_id"]: item
        for item in database_stats["server_statistics"]
    }

    server_statistics = []

    for server in health_checker.get_all_servers():
        stored_stats = database_server_stats.get(server["id"], {})

        server_statistics.append({
            "server_id": server["id"],
            "server_name": server["name"],
            "server_port": server["port"],
            "status": server["status"],
            "requests_handled": stored_stats.get(
                "requests_handled", 0
            ),
            "average_response_time_ms": stored_stats.get(
                "average_response_time_ms"
            ),
        })

    return jsonify({
        "success": True,
        "total_requests": database_stats["total_requests"],
        "completed_requests": database_stats["completed_requests"],
        "failed_requests": database_stats["failed_requests"],
        "algorithm": LOAD_BALANCING_ALGORITHM,
        "server_summary": server_summary,
        "server_statistics": server_statistics,
    })


if __name__ == "__main__":
    print("=" * 55)
    print("       DISTRIBUTED LOAD BALANCING SYSTEM")
    print("=" * 55)

    initialize_database()
    print("[DATABASE] SQLite database initialized")

    health_checker.check_all_servers()

    monitor_thread = Thread(
        target=health_monitor,
        daemon=True,
    )
    monitor_thread.start()

    print(f"[LOAD BALANCER] Running on http://{FLASK_HOST}:{FLASK_PORT}")
    print("[DATABASE] Request history will be stored permanently")
    print("=" * 55)

    app.run(
        host=FLASK_HOST,
        port=FLASK_PORT,
        debug=FLASK_DEBUG,
        threaded=True,
        use_reloader=False,
    )
