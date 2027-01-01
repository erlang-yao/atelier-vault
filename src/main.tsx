/// <reference types="vite/client" />
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './components/ErrorBoundary'
import { isMobileLiteMode } from './utils/mobilePerf'
import './index.css'
import App from './App'

// Flag mobile / touch / reduced-motion devices early so CSS avoids GPU-heavy backdrop-filter stacks
if (typeof document !== 'undefined' && isMobileLiteMode()) {
  document.documentElement.classList.add('is-mobile-lite')
}

// Surface fatal boot/module errors instead of leaving a silent black screen on mobile
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    const root = document.getElementById('root')
    if (root && !root.hasAttribute('data-mounted')) {
      const msg = event.message || '脚本加载失败，请刷新重试'
      root.innerHTML = `<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#0e0c0a;color:#f3ece1;text-align:center;font-family:-apple-system,sans-serif;"><div style="font-size:18px;font-weight:500;">页面启动失败</div><p style="margin-top:10px;max-width:320px;font-size:12px;opacity:.7;word-break:break-word;">${msg.replace(/[<>]/g, '')}</p><button onclick="location.reload()" style="margin-top:18px;padding:9px 20px;border-radius:9999px;border:0;background:#dfbd82;color:#14100c;font-size:13px;font-weight:500;">刷新重试</button></div>`
    }
  })
}

const rootEl = document.getElementById('root')!
rootEl.setAttribute('data-mounted', '1')

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

// Register lightweight static cache Service Worker for instant repeat opens on mobile
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
  })
}
