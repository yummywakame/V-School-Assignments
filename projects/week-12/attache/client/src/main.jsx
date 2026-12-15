import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import BigDataProvider from './context/BigDataProvider.jsx'
import { BASE } from './lib/api.js'

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter basename={BASE.replace(/\/$/, '') || '/'}>
            <BigDataProvider>
                <App />
            </BigDataProvider>
        </BrowserRouter>
    </React.StrictMode>
)
