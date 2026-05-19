import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import AIWorkflowGenerator from '../components/AIWorkflowGenerator'
import ConfirmModal from '../components/ConfirmModal'
import LogsModal from '../components/LogsModal'
import Navbar from '../components/Navbar'
import WorkflowCard from '../components/WorkflowCard'
import WorkflowDataModal from '../components/WorkflowDataModal'
import WorkflowForm from '../components/WorkflowForm'

const initialWorkflowForm = {
  workflow_name: '',
  trigger_type: 'webhook',
  action_type: 'save_to_database',
  status: 'active',
}

function Dashboard() {
  const [workflows, setWorkflows] = useState([])
  const [logs, setLogs] = useState(null)
  const [workflowData, setWorkflowData] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [workflowForm, setWorkflowForm] = useState(initialWorkflowForm)
  const [executingId, setExecutingId] = useState(null)
  const [loadingLogsId, setLoadingLogsId] = useState(null)
  const [loadingDataId, setLoadingDataId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [workflowToDelete, setWorkflowToDelete] = useState(null)

  async function fetchWorkflows() {
    setIsLoading(true)
    setError('')

    try {
      const response = await api.get('/api/workflows')
      setWorkflows(response.data)
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not load workflows.'
      setError(message)
      toast.error('Data load failed')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Load workflows once when the dashboard opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchWorkflows()
  }, [])

  async function createWorkflow(workflowData) {
    setMessage('')
    setError('')

    try {
      await api.post('/api/workflows', workflowData)
      setMessage('Workflow created successfully.')
      toast.success('Workflow created')
      setWorkflowForm(initialWorkflowForm)
      await fetchWorkflows()
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not create workflow.'
      setError(message)
      toast.error(message)
    }
  }

  async function generateWorkflow(prompt) {
    setMessage('')
    setError('')

    const response = await api.post('/api/ai/generate-workflow', { prompt })
    setWorkflowForm(response.data)
    setMessage('Workflow generated. Review the form, then click Create Workflow.')
    toast.success('AI generation successful')
  }

  async function executeWorkflow(workflowId) {
    setMessage('')
    setError('')
    setExecutingId(workflowId)

    try {
      await api.post(`/api/workflows/${workflowId}/execute`)
      setMessage('Workflow executed successfully.')
      toast.success('Workflow executed')
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not execute workflow.'
      setError(message)
      toast.error(message)
    } finally {
      setExecutingId(null)
    }
  }

  async function deleteWorkflow(workflowId) {
    setMessage('')
    setError('')
    setDeletingId(workflowId)

    try {
      await api.delete(`/api/workflows/${workflowId}`)
      setMessage('Workflow deleted successfully.')
      toast.success('Workflow deleted')
      setWorkflowToDelete(null)
      await fetchWorkflows()
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not delete workflow.'
      setError(message)
      toast.error(message)
    } finally {
      setDeletingId(null)
    }
  }

  async function viewLogs(workflowId) {
    setError('')
    setLoadingLogsId(workflowId)

    try {
      const response = await api.get(`/api/workflows/${workflowId}/logs`)
      setLogs(response.data)
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not load logs.'
      setError(message)
      toast.error('Data load failed')
    } finally {
      setLoadingLogsId(null)
    }
  }

  async function viewSavedData(workflowId) {
    setError('')
    setLoadingDataId(workflowId)

    try {
      const response = await api.get(`/api/workflow-data/${workflowId}`)
      setWorkflowData(response.data)
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not load saved data.'
      setError(message)
      toast.error('Data load failed')
    } finally {
      setLoadingDataId(null)
    }
  }

  return (
    <main className="page-shell dashboard">
      <Navbar />

      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">Automation Command Center</span>
          <h1>Build, trigger, and monitor AI-generated workflows.</h1>
          <p>
            Generate webhook workflows from natural language, execute actions,
            and inspect logs and saved payloads from one focused dashboard.
          </p>
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="left-column">
          <AIWorkflowGenerator onGenerate={generateWorkflow} />
          <WorkflowForm
            onCreate={createWorkflow}
            formData={workflowForm}
            setFormData={setWorkflowForm}
          />
        </div>

        <section className="panel">
          <div className="section-header">
            <div>
              <span className="eyebrow">Live Automations</span>
              <h2>Your Workflows</h2>
            </div>
            <button type="button" className="secondary-button" onClick={fetchWorkflows}>
              Refresh
            </button>
          </div>

          {message && <div className="success">{message}</div>}
          {error && <div className="alert">{error}</div>}

          {isLoading ? (
            <div className="empty-state centered-state">Loading workflows...</div>
          ) : workflows.length === 0 ? (
            <div className="empty-state centered-state">
              <strong>No workflows created yet.</strong>
              <span>Use the AI generator or create one manually to get started.</span>
            </div>
          ) : (
            <div className="workflow-list">
              {workflows.map((workflow) => (
                <WorkflowCard
                  key={workflow.id}
                  workflow={workflow}
                  onExecute={() => executeWorkflow(workflow.id)}
                  onViewLogs={() => viewLogs(workflow.id)}
                  onViewData={() => viewSavedData(workflow.id)}
                  onDelete={() => setWorkflowToDelete(workflow)}
                  isExecuting={executingId === workflow.id}
                  isLoadingLogs={loadingLogsId === workflow.id}
                  isLoadingData={loadingDataId === workflow.id}
                  isDeleting={deletingId === workflow.id}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {logs && <LogsModal logs={logs} onClose={() => setLogs(null)} />}
      {workflowData && (
        <WorkflowDataModal data={workflowData} onClose={() => setWorkflowData(null)} />
      )}
      {workflowToDelete && (
        <ConfirmModal
          title="Delete workflow"
          message="Are you sure you want to delete this workflow?"
          confirmText="Delete"
          isLoading={deletingId === workflowToDelete.id}
          onCancel={() => setWorkflowToDelete(null)}
          onConfirm={() => deleteWorkflow(workflowToDelete.id)}
        />
      )}
    </main>
  )
}

export default Dashboard
