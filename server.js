import express from 'express'
import nodemailer from 'nodemailer'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { existsSync } from 'fs'
import { AGENT_TOOLS, toolResult } from './src/data/agentTools.js'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(express.json())
app.use(cors())

const PORT = process.env.PORT || process.env.BACKEND_PORT || 5000

// Configure Nodemailer (just like PHP mail!)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email service (outlook, yahoo, etc.)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD, // App password, NOT your regular password
  },
})

// Endpoint for Lead Form (Request a Quote)
app.post('/api/send-lead.php', async (req, res) => {
  try {
    const { name, email, phone, location, eb_bill, customer_type, installation_type, solution, message } = req.body

    // Validate required fields
    if (!name || !email || !solution) {
      return res.status(400).json({ error: 'Missing required fields: name, email, solution' })
    }

    // Email to company
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO,
      subject: `🌞 New Lead: ${name} - ${solution}`,
      html: `
        <h2>New Lead Generation Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
        <p><strong>Location:</strong> ${location || 'Not provided'}</p>
        <p><strong>Monthly EB Bill:</strong> ₹${eb_bill || 'Not provided'}</p>
        <p><strong>Customer Type:</strong> ${customer_type}</p>
        <p><strong>Installation Type:</strong> ${installation_type}</p>
        <p><strong>Solution:</strong> ${solution}</p>
        <p><strong>Message:</strong></p>
        <p>${message || 'No message'}</p>
        <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
        <hr/>
        <p><small>Reply to: ${email}</small></p>
      `,
      replyTo: email,
    }

    // Send email
    await transporter.sendMail(mailOptions)

    // Also send confirmation to user
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: '✅ We received your quote request - GreenChip Energy',
      html: `
        <h2>Thank you, ${name}!</h2>
        <p>We've received your solar quote request for <strong>${solution}</strong>.</p>
        <p>Our team will review your details and contact you within 24 hours.</p>
        <p>In the meantime, feel free to explore more about our solutions at <strong>greenchipenergy.com</strong></p>
        <p>Best regards,<br/>GreenChip Energy Team</p>
      `,
    })

    res.json({ success: true, message: 'Lead submitted successfully!' })
  } catch (error) {
    console.error('Email error:', error)
    res.status(500).json({ error: 'Failed to send email: ' + error.message })
  }
})

// Endpoint for Contact Form
app.post('/api/send-contact.php', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields: name, email, message' })
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO,
      subject: `📧 Contact Form: ${subject || name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
        <p><strong>Subject:</strong> ${subject || 'No subject'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
        <hr/>
        <p><small>Reply to: ${email}</small></p>
      `,
      replyTo: email,
    }

    await transporter.sendMail(mailOptions)

    // Confirmation to user
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: '✅ We received your message - GreenChip Energy',
      html: `
        <h2>Thank you, ${name}!</h2>
        <p>We've received your message and will get back to you within 24 hours.</p>
        <p>Best regards,<br/>GreenChip Energy Team</p>
      `,
    })

    res.json({ success: true, message: 'Message sent successfully!' })
  } catch (error) {
    console.error('Email error:', error)
    res.status(500).json({ error: 'Failed to send email: ' + error.message })
  }
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend running ✓' })
})

// Serve images directly from the source public/ folder — this is guaranteed to
// exist (committed to git), unlike dist/images which depends on the host's
// build step correctly copying Vite's public/ output.
app.use('/images', express.static(path.join(__dirname, 'public', 'images')))
app.use('/videos', express.static(path.join(__dirname, 'public', 'videos')))

// ─── For AI agents ──────────────────────────────────────────────
// MCP server (Streamable HTTP, stateless, JSON responses) with the same read-only tools
// the site offers in the browser through WebMCP (src/data/agentTools.js).
const SITE = 'https://www.greenchipenergy.com'
const MCP_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
const SERVER_INFO = { name: 'greenchipenergy', title: 'GreenChip Energy', version: '1.0.0' }
const SERVER_CARD = {
  name: 'com.greenchipenergy/site',
  title: 'GreenChip Energy',
  version: SERVER_INFO.version,
  description: 'Read-only tools for GreenChip Energy, a solar EPC company in Hyderabad, India: contact details, solutions and services, solar guides, and solar size/cost/savings estimates.',
  websiteUrl: SITE,
  remotes: [{ type: 'streamable-http', url: `${SITE}/mcp`, supportedProtocolVersions: MCP_VERSIONS }],
  capabilities: { tools: { listChanged: false } },
  tools: AGENT_TOOLS.map(({ name, title, description }) => ({ name, title, description })),
}
const sendCard = (req, res) => res.set('Access-Control-Allow-Origin', '*').json(SERVER_CARD)
app.get('/.well-known/mcp/server-card.json', sendCard)
app.get('/mcp/server-card', sendCard)

function mcpCall({ id, method, params = {} }) {
  const ok = result => ({ jsonrpc: '2.0', id, result })
  const fail = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } })
  switch (method) {
    case 'initialize':
      return ok({
        protocolVersion: MCP_VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : MCP_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: 'Public information about GreenChip Energy (solar EPC, Hyderabad, India). All tools are read-only. For a quote, send people to https://www.greenchipenergy.com/contact/.',
      })
    case 'ping': return ok({})
    case 'tools/list': return ok({ tools: AGENT_TOOLS.map(({ run, ...tool }) => tool) })
    case 'tools/call': {
      const tool = AGENT_TOOLS.find(t => t.name === params.name)
      if (!tool) return fail(-32602, `Unknown tool: ${params.name}`)
      try { return ok(toolResult(tool.run(params.arguments ?? {}))) }
      catch (e) { return ok({ content: [{ type: 'text', text: e.message }], isError: true }) }
    }
    default: return fail(-32601, `Method not found: ${method}`)
  }
}
app.options('/mcp', (req, res) => res.set({ 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, mcp-protocol-version, mcp-session-id, accept' }).sendStatus(204))
app.get('/mcp', (req, res) => res.set('Allow', 'POST').status(405).json({ error: 'Use POST with JSON-RPC (MCP Streamable HTTP). Server card: /.well-known/mcp/server-card.json' }))
app.post('/mcp', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*')
  const body = req.body
  const messages = Array.isArray(body) ? body : [body]
  if (!body || messages.some(m => !m || m.jsonrpc !== '2.0' || typeof m.method !== 'string'))
    return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid JSON-RPC request' } })
  const replies = messages.filter(m => m.id !== undefined).map(mcpCall)   // notifications get no reply
  if (!replies.length) return res.sendStatus(202)
  res.json(Array.isArray(body) ? replies : replies[0])
})

// ─── Built site (npm run build output) ──────────────────────────
const distDir = path.join(__dirname, 'dist')

// Each page also exists as Markdown (dist/<page>/index.md). Agents that ask for it with
// Accept: text/markdown get it; every page advertises it and llms.txt in a Link header.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  if (!req.path.endsWith('/')) return next()
  const md = path.join(distDir, req.path, 'index.md')
  if (!md.startsWith(distDir) || !existsSync(md)) return next()
  res.set('Vary', 'Accept')
  res.set('Link', `<${SITE}/llms.txt>; rel="describedby"; type="text/plain", <${SITE}${req.path}index.md>; rel="alternate"; type="text/markdown", <${SITE}/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"`)
  if (req.accepts(['text/html', 'text/markdown']) === 'text/markdown')   // browsers and */* get HTML
    return res.type('text/markdown; charset=utf-8').sendFile(md)
  next()
})
app.use(express.static(distDir, {
  setHeaders: (res, file) => { if (file.endsWith('.md')) res.setHeader('Content-Type', 'text/markdown; charset=utf-8') },
}))

// Anything else does not exist: the site's 404 page with a real 404 status
app.use((req, res) => {
  res.status(404).sendFile(path.join(distDir, '404.html'))
})

app.listen(PORT, () => {
  console.log(`\n🚀 Email Server running on http://localhost:${PORT}`)
  console.log(`📧 Using email: ${process.env.EMAIL_USER}`)
  console.log(`📬 Sending to: ${process.env.EMAIL_TO}\n`)
})
