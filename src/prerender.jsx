/* Build step only (see vite.config.js): turns each page into HTML, so search engines
   and AI crawlers that do not run JavaScript can read the content. */
import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

export const renderPage = page => renderToString(<React.StrictMode><App first={page}/></React.StrictMode>)
