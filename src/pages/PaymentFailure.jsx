import React from 'react';
import { Button } from '@/components/ui/button';
import { XCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useTheme } from '@/components/ThemeProvider';

export default function PaymentFailurePage() {
    const { getCardStyle, theme } = useTheme();

    return (
        <div className="max-w-2xl mx-auto text-center py-20 px-4">
            <div style={getCardStyle()} className="p-8 md:p-12 rounded-3xl">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-red-400/20">
                    <XCircle className="w-12 h-12 md:w-16 md:h-16" />
                </div>
                <h1 className="text-4xl md:text-5xl font-code-pro font-black mb-6" style={{color: theme.text_primary_color}}>
                    ОШИБКА ОПЛАТЫ
                </h1>
                <div className="text-lg md:text-xl mb-8 space-y-2" style={{color: theme.text_secondary_color}}>
                    <p>К сожалению, не удалось обработать ваш платеж.</p>
                    <p>Пожалуйста, попробуйте снова или свяжитесь с нами.</p>
                </div>
                 <Link to={createPageUrl("Cart")}>
                     <Button variant="outline" size="lg" className="font-black px-8 py-6 rounded-xl border-white/30 text-white hover:bg-white/10 text-lg" style={{color: theme.text_primary_color, borderColor: theme.card_border_color}}>
                        <ArrowLeft className="w-5 h-5 mr-2"/>
                        ВЕРНУТЬСЯ В КОРЗИНУ
                     </Button>
                 </Link>
            </div>
        </div>
    );
}