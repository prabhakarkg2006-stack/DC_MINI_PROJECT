
import { useState } from "react";
import { Send, LoaderCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { dispatchRequest } from "../services/api";

function RequestDispatcher() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleDispatch = async (event) => {
    event.preventDefault();

    if (!message.trim()) {
      setError("Please enter a task before dispatching.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await dispatchRequest({
        message: message.trim(),
      });

      setResult(response);
      setMessage("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "The request could not be processed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel dispatcher-panel">
      <div className="panel-heading">
        <div>
          <h3>Dispatch a New Request</h3>
          <p>Send a task to an available worker server</p>
        </div>
        <div className="dispatcher-icon">
          <Send size={21} />
        </div>
      </div>

      <form onSubmit={handleDispatch}>
        <label className="dispatcher-label" htmlFor="task-message">
          Request details
        </label>

        <textarea
          id="task-message"
          className="dispatcher-input"
          placeholder="Enter a task to send to the worker servers..."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={4}
          disabled={loading}
        />

        <button
          type="submit"
          className="dispatch-button"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="spin-icon" />
              Processing Request...
            </>
          ) : (
            <>
              <Send size={17} />
              Dispatch Request
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="dispatch-feedback dispatch-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="dispatch-result">
          <div className="dispatch-feedback dispatch-success">
            <CheckCircle2 size={18} />
            <strong>Request processed successfully</strong>
          </div>

          <div className="result-details">
            <div>
              <span>Worker server</span>
              <strong>{result.server_name || result.server_id}</strong>
            </div>

            <div>
              <span>Server port</span>
              <strong>{result.server_port}</strong>
            </div>

            <div>
              <span>Response time</span>
              <strong>{result.response_time_ms} ms</strong>
            </div>

            <div>
              <span>Request ID</span>
              <strong className="result-request-id">
                {result.request_id}
              </strong>
            </div>
          </div>

          {result.worker_response && (
            <div className="worker-response">
              <span>Worker response</span>
              <pre>
                {JSON.stringify(result.worker_response, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RequestDispatcher;
