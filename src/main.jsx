import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { pageForPath } from './data/seo.js'
import { AGENT_TOOLS, toolResult } from './data/agentTools.js'

const root = document.getElementById('root')
const app = <React.StrictMode><App first={pageForPath(window.location.pathname)}/></React.StrictMode>
// Built pages already contain their HTML (src/prerender.jsx); the dev server starts empty
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)

// WebMCP: offer the read-only agent tools to AI agents running in the browser
const modelContext = document.modelContext ?? navigator.modelContext
if (modelContext?.registerTool) {
  for (const { run, ...tool } of AGENT_TOOLS) {
    try {
      Promise.resolve(modelContext.registerTool({ ...tool, execute: async input => toolResult(await run(input ?? {})) })).catch(() => {})
    } catch { /* an older or different WebMCP version: skip */ }
  }
}
