import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..', '..')
const screenshotDir = path.join(rootDir, 'docs', 'screenshots')
const frontendUrl = 'http://localhost:5173'
const backendUrl = process.env.VITE_API_BASE_URL?.replace(/\/$/, '')

if (!backendUrl) {
  throw new Error('Set VITE_API_BASE_URL before capturing screenshots.')
}

async function save(page, name, fullPage = true) {
  await page.screenshot({
    path: path.join(screenshotDir, name),
    fullPage,
  })
}

async function api(pathname, options = {}) {
  const response = await fetch(`${backendUrl}${pathname}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  return { response, data }
}

async function getToken(email, password) {
  const { response, data } = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    throw new Error(`Login failed during screenshot setup: ${response.status}`)
  }

  return data.access_token
}

await mkdir(screenshotDir, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 920 } })

try {
  await page.goto(`${frontendUrl}/about`, { waitUntil: 'networkidle' })
  await save(page, 'about-page.png')

  await page.goto(`${frontendUrl}/login`, { waitUntil: 'networkidle' })
  await save(page, 'login-page.png')

  await page.goto(`${frontendUrl}/register`, { waitUntil: 'networkidle' })
  await save(page, 'register-page.png')

  const stamp = Date.now()
  const email = `flowforge.demo.${stamp}@example.com`
  const password = '12345678'

  await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username: `demo${stamp}`,
      email,
      password,
    }),
  })

  const token = await getToken(email, password)

  await page.goto(`${frontendUrl}/login`, { waitUntil: 'networkidle' })
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Login' }).click()
  await page.waitForURL(`${frontendUrl}/dashboard`, { waitUntil: 'networkidle' })

  await page.getByLabel('Workflow instruction').fill(
    'When perfume order data comes through webhook, save it to database',
  )
  await page.getByRole('button', { name: 'Generate Workflow' }).click()
  const workflowNameInput = page.locator('input[name="workflow_name"]')
  let generatedName = ''
  for (let attempt = 0; attempt < 90; attempt += 1) {
    const value = await workflowNameInput.inputValue()
    if (value) {
      generatedName = value
      break
    }
    await page.waitForTimeout(500)
  }
  if (!generatedName) {
    throw new Error('AI generation did not fill the workflow form.')
  }
  await save(page, 'ai-workflow-generator.png')

  await page.getByRole('button', { name: 'Create Workflow' }).click()
  await page.locator('.workflow-card').waitFor({ timeout: 15000 })
  await save(page, 'dashboard.png')

  const workflowsResult = await api('/api/workflows', {
    headers: { Authorization: `Bearer ${token}` },
  })
  const workflow = workflowsResult.data[0]

  await api(`/api/webhooks/${workflow.id}`, {
    method: 'POST',
    body: JSON.stringify({
      customer_name: 'Ayaan',
      email: 'ayaan@test.com',
      product: 'Rose Veil',
      amount: 999,
    }),
  })

  await page.getByRole('button', { name: 'View Logs' }).click()
  await page.getByText('Execution Logs').waitFor({ timeout: 15000 })
  await save(page, 'execution-logs.png')
  await page.getByRole('button', { name: 'Close modal' }).click()

  await page.getByRole('button', { name: 'View Saved Data' }).click()
  await page.getByText('Saved Workflow Data').waitFor({ timeout: 15000 })
  await save(page, 'saved-workflow-data.png')
  await page.getByRole('button', { name: 'Close modal' }).click()

  await page.getByRole('button', { name: 'Delete' }).click()
  await page.getByText('Are you sure you want to delete this workflow?').waitFor({
    timeout: 15000,
  })
  await save(page, 'delete-confirmation.png')
  await page.locator('.confirm-modal').getByRole('button', { name: 'Delete' }).click()
  await page.getByText('No workflows created yet.').waitFor({ timeout: 15000 })

  console.log(`Screenshots saved to ${screenshotDir}`)
} finally {
  await browser.close()
}
