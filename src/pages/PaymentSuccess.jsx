import React, { useEffect, useState } from 'react';
import { Order } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useTheme } from '@/components/ThemeProvider';

export default function PaymentSuccessPage() {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const { getCardStyle, theme } = useTheme();

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('orderId');

        async function fetchOrder() {
            if (orderId) {
                try {
                    const fetchedOrder = await Order.get(orderId);
                    setOrder(fetchedOrder);
                } catch (error) {
                    console.error("Failed to fetch order:", error);
                }
            }
            setLoading(false);
        }

        fetchOrder();
    }, []);

    return (
        <div className="max-w-2xl mx-auto text-center py-20 px-4">
            <div style={getCardStyle()} className="p-8 md:p-12 rounded-3xl">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-green-400/20">
                    {loading ? <Loader2 className="w-12 h-12 md:w-16 md:h-16 animate-spin"/> : <CheckCircle className="w-12 h-12 md:w-16 md:h-16" />}
                </div>
                <h1 className="text-4xl md:text-5xl font-code-pro font-black mb-6" style={{color: theme.text_primary_color}}>
                    {loading ? 'ПРОВЕРЯЕМ ЗАКАЗ...' : 'ОПЛАТА ПРОШЛА УСПЕШНО!'}
                </h1>
                {order && (
                     <div className="text-lg md:text-xl mb-8 space-y-2" style={{color: theme.text_secondary_color}}>
                        <p>Спасибо за ваш заказ, <span className="font-bold" style={{color: theme.accent_color_1}}>{order.customer_name}</span>!</p>
                        <p>Команда <span className="font-bold" style={{color: theme.accent_color_1}}>{order.team_name}</span> зарегистрирована.</p>
                        <p>Заказ <span className="font-mono bg-white/10 px-3 py-1 rounded-lg" style={{color: theme.accent_color_1}}>#{order.id.slice(-6)}</span> подтвержден.</p>
                     </div>
                )}
                 <Link to={createPageUrl("Home")}>
                     <Button size="lg" className="font-black px-8 py-6 rounded-xl text-lg" style={{backgroundColor: theme.accent_color_1, color: theme.calendar_selected_text}}>
                        ВЕРНУТЬСЯ НА ГЛАВНУЮ
                        <ArrowRight className="w-5 h-5 ml-2"/>
                     </Button>
                 </Link>
            </div>
        </div>
    );
}