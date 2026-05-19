import { useState } from 'react'

function WorkflowForm({ formData, setFormData, onCreate }) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      await onCreate(formData)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <span className="eyebrow">Workflow Builder</span>
        <h2>Create Workflow</h2>
        <p>Review the generated workflow or create one manually.</p>
      </div>
      <form className="workflow-form" onSubmit={handleSubmit}>
        <label>
          Workflow name
          <input
            name="workflow_name"
            value={formData.workflow_name}
            onChange={handleChange}
            placeholder="Save Customer Data"
            required
          />
        </label>

        <label>
          Trigger type
          <input
            name="trigger_type"
            value={formData.trigger_type}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Action type
          <input
            name="action_type"
            value={formData.action_type}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Status
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="active">active</option>
            <option value="inactive">inactive</option>
          </select>
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Workflow'}
        </button>
      </form>
    </section>
  )
}

export default WorkflowForm
