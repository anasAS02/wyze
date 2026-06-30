import React from 'react'
import ReactDOM from 'react-dom/client'
import { BundleProvider } from './context/BundleContext.jsx'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BundleProvider>
      <App />
    </BundleProvider>
  </React.StrictMode>,
)
