function LogsModal({ logs, onClose }) {
  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="modal-header">
          <h2>Execution Logs</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close modal"
          >
            x
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="empty-state centered-state">No execution logs available.</div>
        ) : (
          <div className="stack">
            {logs.map((log) => (
              <article key={log.id} className="data-block">
                <div className="workflow-meta">
                  <span>Status: {log.execution_status}</span>
                  <span>{new Date(log.executed_at).toLocaleString()}</span>
                </div>
                <p>{log.message}</p>
                <pre>{JSON.stringify({ payload: log.payload, action_result: log.action_result }, null, 2)}</pre>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default LogsModal
