import React, { createContext, useContext, useState, useCallback } from 'react'

export type ToastType = 'success' | 'info' | 'error'

export interface ToastMessage {
  id: string
  text: string
  type: ToastType
  icon?: string
}

interface ToastContextValue {
  showToast: (text: string, type?: ToastType, icon?: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const showToast = useCallback((text: string, type: ToastType = 'info', icon?: string) => {
    const id = crypto.randomUUID()
    const autoIcon = icon || (type === 'success' ? '✨' : type === 'error' ? '⚠️' : '💡')
    setToasts(prev => [...prev.slice(-4), { id, text, type, icon: autoIcon }])

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }, [])

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast-pill ${toast.type}`} onClick={() => removeToast(toast.id)}>
            <span className="toast-icon">{toast.icon}</span>
            <span className="toast-text">{toast.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    return { showToast: () => {} }
  }
  return ctx
}
