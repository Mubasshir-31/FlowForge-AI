import toast from 'react-hot-toast'
import { apiBaseUrl } from '../api/axios'

function WorkflowCard({
  workflow,
  onDelete,
  onExecute,
  onViewLogs,
  onViewData,
  isExecuting,
  isLoadingLogs,
  isLoadingData,
  isDeleting,
}) {
  const webhookUrl = workflow.webhook_url
    ? `${apiBaseUrl}${workflow.webhook_url}`
    : 'Not available'

  async function copyWebhookUrl() {
    if (!workflow.webhook_url) {
      return
    }

    await navigator.clipboard.writeText(webhookUrl)
    toast.success('Webhook URL copied')
  }

  return (
    <article className="workflow-card">
      <div className="workflow-card-header">
        <div>
          <h3>{workflow.workflow_name}</h3>
          <span className={`status-badge ${workflow.status}`}>{workflow.status}</span>
        </div>
        <button
          type="button"
          className="danger-button"
          onClick={onDelete}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>

      <div className="workflow-meta">
        <span className="type-badge">Trigger: {workflow.trigger_type}</span>
        <span className="type-badge">Action: {workflow.action_type}</span>
      </div>

      <div className="webhook-field">
        <label>
          Webhook URL
          <div className="input-with-button">
            <input value={webhookUrl} readOnly />
            <button
              type="button"
              className="secondary-button"
              onClick={copyWebhookUrl}
              disabled={!workflow.webhook_url}
            >
              Copy
            </button>
          </div>
        </label>
      </div>

      <div className="button-row">
        <button type="button" onClick={onExecute} disabled={isExecuting}>
          {isExecuting ? 'Executing...' : 'Execute'}
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={onViewLogs}
          disabled={isLoadingLogs}
        >
          {isLoadingLogs ? 'Loading logs...' : 'View Logs'}
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={onViewData}
          disabled={isLoadingData}
        >
          {isLoadingData ? 'Loading data...' : 'View Saved Data'}
        </button>
      </div>
    </article>
  )
}

export default WorkflowCard
