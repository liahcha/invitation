import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'default' | 'error';
}

interface ToastContextValue {
  showToast: (text: string, tone?: 'default' | 'error') => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: 'default' | 'error' = 'default') => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    timerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            maxWidth: 'calc(100vw - 40px)',
            padding: '12px 20px',
            borderRadius: '4px',
            fontSize: '14px',
            lineHeight: 1.5,
            color: '#FAF8F5',
            backgroundColor: toast.tone === 'error' ? '#B44A3C' : '#2E2A26',
            boxShadow: '0 6px 24px rgba(46, 42, 38, 0.22)',
            textAlign: 'center',
          }}
        >
          {toast.text}
        </div>
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext);
}
