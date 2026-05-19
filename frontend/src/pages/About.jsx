import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const features = [
  'AI Workflow Generator',
  'Webhook Triggers',
  'Action Engine',
  'JWT Authentication',
  'Execution Logs',
  'Saved Payload Storage',
  'MongoDB Persistence',
  'React Dashboard',
]

const steps = [
  'User logs in',
  'User describes automation',
  'AI generates workflow',
  'User creates workflow',
  'Webhook receives data',
  'Action engine saves payload',
  'Logs and saved data are visible in dashboard',
]

const stack = [
  'FastAPI',
  'React',
  'MongoDB',
  'JWT',
  'OpenRouter AI',
  'Axios',
  'Render/Vercel ready',
]

function About() {
  return (
    <main className="page-shell">
      <Navbar />

      <section className="about-hero">
        <div className="eyebrow">AI Workflow Automation Platform</div>
        <h1>FlowForge AI</h1>
        <p>
          A workflow automation platform that turns simple instructions into
          webhook-based automations you can run, inspect, and improve.
        </p>
        <div className="hero-actions">
          <Link to="/dashboard" className="button-link">
            Go to Dashboard
          </Link>
          <Link to="/dashboard" className="button-link secondary-link">
            Create Workflow
          </Link>
        </div>
      </section>

      <section className="about-grid">
        <article className="glass-card wide-card">
          <h2>What Is FlowForge AI?</h2>
          <p>
            FlowForge AI helps users create automation workflows using simple
            natural language. Users can generate workflows, receive webhook data,
            execute actions, save payloads, and track execution logs.
          </p>
        </article>

        <article className="glass-card">
          <h2>Why This Project Exists</h2>
          <p>
            Businesses and developers often repeat manual tasks like saving lead
            data, handling order payloads, tracking webhook events, and managing
            automation logs. FlowForge AI solves this by creating a simple
            automation layer.
          </p>
        </article>

        <article className="glass-card">
          <h2>Benefits</h2>
          <p>
            FlowForge AI saves repetitive manual work, helps users automate data
            collection, gives visibility through logs, and makes workflow
            creation easier using AI. It is useful for SaaS, ecommerce, lead
            capture, internal tools, and automation demos.
          </p>
        </article>
      </section>

      <section className="about-section">
        <div className="section-title">
          <span className="eyebrow">System Flow</span>
          <h2>How It Works</h2>
        </div>
        <div className="timeline-grid">
          {steps.map((step, index) => (
            <div key={step} className="timeline-card">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="section-title">
          <span className="eyebrow">Product Surface</span>
          <h2>Key Features</h2>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article key={feature} className="feature-card">
              <h3>{feature}</h3>
              <p>Built into the platform as part of the workflow automation stack.</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-grid">
        <article className="glass-card">
          <h2>Tech Stack</h2>
          <div className="chip-list">
            {stack.map((item) => (
              <span key={item} className="chip">
                {item}
              </span>
            ))}
          </div>
        </article>

        <article className="glass-card">
          <h2>Use Case Example</h2>
          <p>
            A perfume ecommerce store receives order data through a webhook.
            FlowForge AI stores the order payload, tracks execution status, and
            allows the admin to view saved order data.
          </p>
        </article>
      </section>
    </main>
  )
}

export default About
