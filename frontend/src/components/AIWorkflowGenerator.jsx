import { useState } from 'react'
import toast from 'react-hot-toast'

function AIWorkflowGenerator({ onGenerate }) {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!prompt.trim()) {
      setError('Please enter a workflow instruction.')
      toast.error('Enter a workflow instruction')
      return
    }

    setIsGenerating(true)

    try {
      await onGenerate(prompt.trim())
      setPrompt('')
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not generate workflow.'
      setError(message)
      toast.error('AI generation failed')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <span className="eyebrow">AI Assistant</span>
        <h2>AI Workflow Generator</h2>
        <p>Describe an automation and let AI prepare the workflow.</p>
      </div>
      <form className="workflow-form" onSubmit={handleSubmit}>
        <label>
          Workflow instruction
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Example: When perfume order data comes through webhook, save it to database"
            rows="4"
          />
        </label>

        {error && <div className="alert">{error}</div>}

        <button type="submit" disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Generate Workflow'}
        </button>
      </form>
    </section>
  )
}

export default AIWorkflowGenerator
