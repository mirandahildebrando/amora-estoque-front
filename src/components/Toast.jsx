import { useEffect, useState } from 'react';
import './Toast.css';

let toastFn = null;
export function showToast(msg, type = 'success') {
  if (toastFn) toastFn(msg, type);
}

export function ToastContainer() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    toastFn = (msg, type) => {
      setToast({ msg, type });
      setTimeout(() => setToast(null), 3500);
    };
  }, []);

  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type}`}>
      <span>{toast.type === 'success' ? '✓' : '✕'}</span>
      {toast.msg}
    </div>
  );
}