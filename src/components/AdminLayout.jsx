import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { LayoutDashboard, Calendar, ShoppingCart, Building2, Tag, Home, LogOut, Menu, X } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
    { name: 'Дашборд', page: 'WowSuperAdmin_dashboard', icon: LayoutDashboard },
    { name: 'Синхронизация', page: 'WowSuperAdmin_sync', icon: Tag },
    { name: 'Игры', page: 'WowSuperAdmin_games', icon: Calendar },
    { name: 'Заказы', page: 'WowSuperAdmin_orders', icon: ShoppingCart },
    { name: 'Площадки', page: 'WowSuperAdmin_venues', icon: Building2 },
    { name: 'Промокоды', page: 'WowSuperAdmin_promocodes', icon: Tag },
];

export default function AdminLayout({ children }) {
    const location = useLocation();
    const { getBackgroundStyle, theme } = useTheme();
    const currentPage = location.pathname.split('/').pop();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('admin_authenticated');
        window.location.reload();
    };

    const sidebarContent = (
        <>
            <div 
                className="p-6 text-center border-b" 
                style={{borderColor: theme.card_border_color}}
            >
                <h1 className="text-xl font-bold font-code-pro" style={{color: theme.accent_color_1}}>ВАУ АДМИН</h1>
            </div>
            <nav className="flex-grow p-4">
                <ul className="space-y-2">
                    {navItems.map((item) => {
                        const url = createPageUrl(item.page);
                        const isActive = currentPage === item.page;
                        return (
                            <li key={item.name}>
                                <Link 
                                    to={url}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium hover:scale-105 transform hover:bg-white/20`}
                                    style={{
                                        backgroundColor: isActive ? theme.accent_color_1 : 'transparent',
                                        color: isActive ? theme.calendar_selected_text || '#000' : '#ffffff'
                                    }}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
            <div className="p-4 border-t" style={{borderColor: theme.card_border_color}}>
                <Link 
                    to={createPageUrl('Home')} 
                    className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-white mb-2 hover:scale-105 transform"
                    onClick={() => setIsMobileMenuOpen(false)}
                >
                    <Home className="w-5 h-5" />
                    <span>Вернуться на сайт</span>
                </Link>
                 <button 
                    onClick={handleLogout} 
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-left text-white hover:scale-105 transform"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Выйти</span>
                </button>
            </div>
        </>
    );

    return (
        <div style={getBackgroundStyle()} className="min-h-screen flex">
            {/* Mobile menu button */}
            <motion.button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg text-white"
                style={{ backgroundColor: theme.accent_color_1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={isMobileMenuOpen ? 'close' : 'menu'}
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </motion.div>
                </AnimatePresence>
            </motion.button>

            {/* Desktop Sidebar */}
            <motion.aside 
                className="w-64 flex-col fixed h-full z-40 hidden lg:flex"
                style={{
                    background: 'rgba(0,0,0,0.3)', 
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    borderRight: `1px solid ${theme.card_border_color}`
                }}
                initial={{ x: -264 }}
                animate={{ x: 0 }}
                transition={{ duration: 0.5 }}
            >
                {sidebarContent}
            </motion.aside>
            
            {/* Mobile Sidebar */}
            <AnimatePresence>
            {isMobileMenuOpen && (
                 <motion.aside 
                    className="w-64 flex flex-col fixed h-full z-40 lg:hidden"
                    style={{
                        background: 'rgba(20,20,30,0.8)', 
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                        borderRight: `1px solid ${theme.card_border_color}`
                    }}
                    initial={{ x: -264 }}
                    animate={{ x: 0 }}
                    exit={{ x: -264 }}
                    transition={{ duration: 0.3, type: 'tween' }}
                >
                    {sidebarContent}
                </motion.aside>
            )}
            </AnimatePresence>


            {/* Mobile overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div 
                        className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
                        onClick={() => setIsMobileMenuOpen(false)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />
                )}
            </AnimatePresence>

            <motion.main 
                className="flex-1 lg:ml-64 p-4 md:p-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
            >
                <div className="rounded-2xl p-4 sm:p-6 bg-white/90 text-slate-800" style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)'
                }}>
                    {children}
                </div>
            </motion.main>
        </div>
    );
}