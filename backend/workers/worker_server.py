
import argparse
import time
from datetime import datetime

from flask import Flask, jsonify, request


def create_worker(server_id, server_name, port):

    app = Flask(__name__)

    @app.route("/health", methods=["GET"])
    def health():

        return jsonify({
            "success": True,
            "server_id": server_id,
            "server_name": server_name,
            "status": "active",
            "port": port
        })

    @app.route("/process", methods=["POST"])
    def process_request():

        data = request.get_json(silent=True) or {}

        request_id = data.get("request_id")

        if not request_id:
            return jsonify({
                "success": False,
                "message": "Request ID is required"
            }), 400

        start_time = time.perf_counter()

        # Simulate a small amount of processing work
        time.sleep(0.2)

        processing_time = round(
            (time.perf_counter() - start_time) * 1000,
            2
        )

        return jsonify({
            "success": True,
            "message": "Request processed successfully",
            "request_id": request_id,
            "server_id": server_id,
            "server_name": server_name,
            "server_port": port,
            "received_data": data.get("payload", {}),
            "processing_time_ms": processing_time,
            "processed_at": datetime.now().isoformat()
        })

    return app


if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description="Distributed Worker Server"
    )

    parser.add_argument("--id", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--port", required=True, type=int)

    args = parser.parse_args()

    worker_app = create_worker(
        args.id,
        args.name,
        args.port
    )

    print("=" * 45)
    print("DISTRIBUTED WORKER SERVER")
    print("=" * 45)
    print(f"Server ID: {args.id}")
    print(f"Server Name: {args.name}")
    print(f"Port: {args.port}")
    print(f"Health URL: http://127.0.0.1:{args.port}/health")
    print("=" * 45)

    worker_app.run(
        host="127.0.0.1",
        port=args.port,
        debug=False,
        threaded=True,
        use_reloader=False
    )
