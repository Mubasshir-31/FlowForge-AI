function WorkflowDataModal({ data, onClose }) {
  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="modal-header">
          <h2>Saved Workflow Data</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close modal"
          >
            x
          </button>
        </div>

        {data.length === 0 ? (
          <div className="empty-state centered-state">No saved workflow data.</div>
        ) : (
          <div className="stack">
            {data.map((item) => (
              <article key={item.id} className="data-block">
                <div className="workflow-meta">
                  <span>Action: {item.action_type}</span>
                  <span>{new Date(item.created_at).toLocaleString()}</span>
                </div>
                <pre>{JSON.stringify(item.payload, null, 2)}</pre>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default WorkflowDataModal
