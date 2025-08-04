

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ShoppingCart } from "lucide-react";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";
import { motion, AnimatePresence } from "framer-motion";

const logoUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/5123106b2_Logo_Graphic-012.png";

const Logo = () => {
    const { theme } = useTheme();
    return (
        <Link to={createPageUrl("Home")} className="group">
            <motion.img 
                src={logoUrl}
                alt="ВАУ КВИЗ" 
                className="h-16 w-auto transition-transform"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            />
        </Link>
    );
};

const LayoutContent = ({ children, currentPageName }) => {
    const [cartCount, setCartCount] = useState(0);
    const { theme, getBackgroundStyle } = useTheme();
    const location = useLocation();

    useEffect(() => {
        const updateCartCount = () => {
            const cart = JSON.parse(localStorage.getItem('wow-quiz-cart') || '[]');
            setCartCount(cart.length);
        };

        updateCartCount();
        const cartUpdateListener = () => updateCartCount();
        window.addEventListener('storage', cartUpdateListener);
        window.addEventListener('cartUpdated', cartUpdateListener);

        return () => {
            window.removeEventListener('storage', cartUpdateListener);
            window.removeEventListener('cartUpdated', cartUpdateListener);
        };
    }, []);
    
    // Добавляем favicon в head
    useEffect(() => {
        let favicon = document.querySelector('link[rel="icon"]');
        if (!favicon) {
            favicon = document.createElement('link');
        }
        favicon.rel = 'icon';
        favicon.href = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/3c545017d_Asset_1.png';
        document.head.appendChild(favicon);
    }, []);
    
    if (currentPageName && currentPageName.startsWith('WowSuperAdmin')) {
        return <main>{children}</main>;
    }
    
    return (
        <div style={getBackgroundStyle()} className="min-h-screen">
            <header className="py-3 px-4 md:px-6 lg:px-10 sticky top-0 z-40">
                <motion.nav 
                    className="flex justify-between items-center max-w-7xl mx-auto px-4 md:px-6 py-3 rounded-3xl"
                    style={{
                        background: 'linear-gradient(to right, #E71D73, #694092)',
                        border: `${theme.card_border_width}px solid rgba(255, 255, 255, 0.2)`,
                        borderRadius: '24px',
                        boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.3)'
                    }}
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <Logo />
                    <div className="flex items-center gap-4">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Link 
                                to={createPageUrl("Cart")} 
                                className="relative flex items-center gap-2 text-sm font-bold px-4 md:px-6 py-3 rounded-xl transition-all duration-300 shadow-lg"
                                style={{
                                    backgroundColor: theme.accent_color_1,
                                    color: theme.calendar_selected_text
                                }}
                            >
                                <ShoppingCart className="w-5 h-5"/>
                                <span className="hidden sm:inline">Корзина</span>
                                <AnimatePresence>
                                    {cartCount > 0 && (
                                        <motion.span 
                                            className="absolute -top-2 -right-2 w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold border-2"
                                            style={{
                                                backgroundColor: theme.accent_color_2,
                                                color: '#ffffff',
                                                borderColor: theme.card_background_color
                                            }}
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            exit={{ scale: 0 }}
                                            transition={{ type: "spring", bounce: 0.5 }}
                                        >
                                            {cartCount}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </Link>
                        </motion.div>
                    </div>
                </motion.nav>
            </header>
            
            <AnimatePresence mode="wait">
                <motion.main 
                    key={location.pathname}
                    className="px-4 md:px-0 pt-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {children}
                </motion.main>
            </AnimatePresence>
            
            <footer className="text-center py-8 mt-16 px-4">
                <div className="max-w-7xl mx-auto px-6">
                    <motion.div 
                        className="flex justify-center mb-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <Logo />
                    </motion.div>
                    <p className="mt-4 text-sm" style={{color: theme.text_secondary_color}}>
                        © 2024 ВАУ КВИЗ. Интеллектуально-развлекательное шоу.
                    </p>
                    <p className="mt-2 text-xs opacity-70" style={{color: theme.text_secondary_color}}>
                        Разработано с ❤️ на платформе base44
                    </p>
                    <div className="mt-6">
                        <Link 
                            to={createPageUrl('WowSuperAdmin_dashboard')} 
                            className="text-xs hover:underline transition-colors"
                            style={{color: theme.text_secondary_color}}
                        >
                            Вход для администратора
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default function Layout({ children, currentPageName }) {
    return (
        <ThemeProvider>
            <LayoutContent currentPageName={currentPageName}>{children}</LayoutContent>
        </ThemeProvider>
    );
}

