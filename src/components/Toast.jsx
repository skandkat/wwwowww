import React, { useState, useEffect } from 'react';
import { Check, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from './ThemeProvider';

const Toast = ({ message, type = 'success', onClose }) => {
    const { theme } = useTheme();
    
    const icons = {
        success: <Check className="w-5 h-5" />,
        error: <X className="w-5 h-5" />,
        info: <AlertCircle className="w-5 h-5" />
    };

    const colors = {
        success: { bg: theme.accent_color_1, text: '#062E40' },
        error: { bg: theme.accent_color_2, text: '#ffffff' },
        info: { bg: '#694092', text: '#ffffff' }
    };

    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <motion.div
            initial={{ opacity: 0, x: 300, scale: 0.3 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, x: 300, transition: { duration: 0.2 } }}
            className="fixed z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[320px] border-2 border-white/20"
            style={{
                top: '20px',
                right: '20px',
                backgroundColor: colors[type].bg,
                color: colors[type].text
            }}
        >
            {icons[type]}
            <span className="flex-1 font-bold text-base">{message}</span>
            <button 
                onClick={onClose} 
                className="opacity-70 hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-white/10"
            >
                <X className="w-4 h-4" />
            </button>
        </motion.div>
    );
};

export const useToast = () => {
    const [toast, setToast] = useState(null);

    const addToast = (message, type = 'success') => {
        // Убираем старое уведомление перед показом нового
        setToast(null);
        setTimeout(() => {
            const id = Date.now();
            setToast({ id, message, type });
        }, 100);
    };

    const removeToast = () => {
        setToast(null);
    };

    const ToastContainer = () => (
        <AnimatePresence>
            {toast && (
                <Toast 
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    onClose={removeToast}
                />
            )}
        </AnimatePresence>
    );

    return { addToast, ToastContainer };
};

export default Toast;