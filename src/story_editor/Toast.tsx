import { useEffect } from 'react';
import './Toast.css';

export type ToastType = 'message' | 'success' | 'error';

export interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    onClose: (id: string) => void;
}

function Toast({ id, message, type, duration = 3000, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, duration);

        return () => clearTimeout(timer);
    }, [id, duration, onClose]);

    return (
        <div className={`toast toast-${type}`} onClick={() => onClose(id)}>
            <div className="toast-icon">
                {type === 'success' && '✓'}
                {type === 'error' && '✕'}
                {type === 'message' && 'ℹ'}
            </div>
            <div>{message}</div>
        </div>
    );
}

export default Toast;
