import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

async function clearSiteCacheAndReload() {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations()
      await Promise.all(regs.map((r) => r.unregister()))
    }
    if ('caches' in window) {
      const keys = await caches.keys()
      await Promise.all(keys.map((k) => caches.delete(k)))
    }
  } catch {
    // ignore cleanup failures
  }
  window.location.reload()
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || String(error || '未知渲染错误'),
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Atelier Vault ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: '#0e0c0a',
          color: '#f3ece1',
          textAlign: 'center',
          fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif",
        }}
      >
        <div style={{ fontSize: '18px', fontWeight: 500, letterSpacing: '0.08em' }}>
          页面遇到了点小状况
        </div>
        <p
          style={{
            marginTop: '10px',
            maxWidth: '340px',
            fontSize: '12px',
            lineHeight: 1.6,
            color: 'rgba(231, 218, 198, 0.72)',
            wordBreak: 'break-word',
          }}
        >
          {this.state.message}
        </p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '9px 18px',
              borderRadius: '9999px',
              border: 'none',
              background: '#dfbd82',
              color: '#14100c',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            刷新重试
          </button>
          <button
            type="button"
            onClick={() => void clearSiteCacheAndReload()}
            style={{
              padding: '9px 18px',
              borderRadius: '9999px',
              border: '1px solid rgba(230, 199, 146, 0.35)',
              background: 'transparent',
              color: '#e7dac6',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            清缓存并重载
          </button>
        </div>
      </div>
    )
  }
}
