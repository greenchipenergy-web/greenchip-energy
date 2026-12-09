import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { pageForPath } from './data/seo.js'

const root = document.getElementById('root')
const app = <React.StrictMode><App first={pageForPath(window.location.pathname)}/></React.StrictMode>
// Built pages already contain their HTML (src/prerender.jsx); the dev server starts empty
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
