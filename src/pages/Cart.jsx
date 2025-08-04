
import React, { useState, useEffect, useMemo } from 'react';
import { Order } from '@/api/entities';
import { OrderItem } from '@/api/entities';
import { Promocode } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Trash2, ShoppingCart, ArrowLeft, CheckCircle, AlertCircle, Loader2, Plus, Minus } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useToast } from '@/components/Toast';
import { testTinkoffPayment } from '@/api/functions';
import { useTheme } from '@/components/ThemeProvider';

export default function CartPage() {
    const [cart, setCart] = useState([]);
    const [form, setForm] = useState({
        name: '',
        team: '',
        phone: '',
        comment: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [promoCodeInput, setPromoCodeInput] = useState('');
    const [appliedPromo, setAppliedPromo] = useState(null);
    const [promoError, setPromoError] = useState('');
    const { addToast, ToastContainer } = useToast();
    const { theme } = useTheme();

    const updateCart = (newCart) => {
        setCart(newCart);
        localStorage.setItem('wow-quiz-cart', JSON.stringify(newCart));
        window.dispatchEvent(new Event('cartUpdated'));
    };

    useEffect(() => {
        const storedCart = JSON.parse(localStorage.getItem('wow-quiz-cart') || '[]');
        setCart(storedCart);
    }, []);

    const subtotal = useMemo(() => {
        if (!cart) return 0;
        return cart.reduce((sum, item) => sum + (item.participants * item.game.price_per_person), 0);
    }, [cart]);

    const discountAmount = useMemo(() => {
        if (!appliedPromo || !subtotal) return 0;
        if (appliedPromo.discount_type === 'percentage') {
            return subtotal * (appliedPromo.value / 100);
        }
        return Math.min(appliedPromo.value, subtotal);
    }, [appliedPromo, subtotal]);

    const totalAmount = subtotal - discountAmount;

    const handleParticipantsChange = (gameId, participants) => {
        if (participants < 1) return;
        const updatedCart = cart.map(item =>
            item.game.id === gameId ? { ...item, participants } : item
        );
        updateCart(updatedCart);
    };

    const handleRemoveItem = (gameId) => {
        const updatedCart = cart.filter(item => item.game.id !== gameId);
        updateCart(updatedCart);
        addToast('Игра удалена из корзины', 'info');
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleApplyPromo = async () => {
        if (!promoCodeInput) return;
        
        setPromoError('');
        try {
            const promocodes = await Promocode.filter({ 
                code: promoCodeInput.toUpperCase(),
                is_active: true 
            });
            
            if (promocodes.length === 0) {
                setPromoError('Промокод не найден или неактивен');
                return;
            }
            
            setAppliedPromo(promocodes[0]);
            addToast('Промокод применен!', 'success');
        } catch (error) {
            setPromoError('Ошибка при проверке промокода');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const orderData = {
                customer_name: form.name,
                team_name: form.team,
                phone: form.phone,
                comment: form.comment,
                promo_code: appliedPromo?.code || '',
                total_amount: subtotal,
                discount_amount: discountAmount,
                final_amount: totalAmount
            };

            const order = await Order.create(orderData);

            const orderItems = cart.map(item => ({
                order_id: order.id,
                game_id: item.game.id,
                game_title: item.game.title,
                game_date: item.game.game_date,
                participants_count: item.participants,
                price_per_person: item.game.price_per_person,
                subtotal: item.participants * item.game.price_per_person
            }));

            await OrderItem.bulkCreate(orderItems);

            const successUrl = `${window.location.origin}${createPageUrl('PaymentSuccess')}?orderId=${order.id}`;
            const failUrl = `${window.location.origin}${createPageUrl('PaymentFailure')}`;

            const { data: paymentResult } = await testTinkoffPayment({
                orderId: order.id,
                amount: totalAmount,
                description: `Оплата за участие в квизе. Команда: ${form.team}`,
                successUrl,
                failUrl
            });

            if (paymentResult.status === 'success') {
                await Order.update(order.id, { 
                    payment_id: paymentResult.paymentId,
                    payment_link: paymentResult.paymentUrl 
                });
                
                localStorage.removeItem('wow-quiz-cart');
                window.location.href = paymentResult.paymentUrl;
            } else {
                throw new Error(paymentResult.message || 'Ошибка создания платежа');
            }
        } catch (error) {
            console.error('Order creation error:', error);
            addToast(`Ошибка при создании заказа: ${error.message}`, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!cart || cart.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div 
                    className="p-8 md:p-12 rounded-3xl text-center max-w-2xl w-full shadow-2xl"
                    style={{
                        background: 'linear-gradient(135deg, #E71D73, #694092)',
                        border: `2px solid rgba(255, 255, 255, 0.3)`
                    }}
                >
                    <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-8 rounded-full flex items-center justify-center bg-white/20">
                        <ShoppingCart className="w-12 h-12 md:w-16 md:h-16 text-white" />
                    </div>
                    <h1 className="text-3xl md:text-5xl font-code-pro font-black mb-6 uppercase text-white">
                        КОРЗИНА ПУСТА
                    </h1>
                    <p className="text-lg md:text-xl mb-8 text-white/80">
                        Возвращайтесь на главную страницу, чтобы выбрать игры для участия.
                    </p>
                    <Link to={createPageUrl("Home")}>
                        <Button size="lg" className="font-black px-8 py-6 rounded-xl text-lg shadow-lg bg-white/20 hover:bg-white/30 text-white border-2 border-white/30">
                            <ArrowLeft className="w-5 h-5 mr-2"/>
                            ВЫБРАТЬ ИГРЫ
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4">
            <ToastContainer />
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-6xl font-black font-code-pro mb-4 uppercase text-white">
                        ОФОРМЛЕНИЕ ЗАКАЗА
                    </h1>
                    <p className="text-lg text-white/80">
                        Проверьте детали заказа и заполните форму
                    </p>
                </div>
                
                {/* Мобильная версия */}
                <div className="lg:hidden space-y-6">
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold mb-4 uppercase text-white">Ваши игры:</h2>
                        {cart.map((item, index) => (
                            <div 
                                key={item.game.id} 
                                className="p-4 rounded-2xl shadow-xl"
                                style={{
                                    background: `linear-gradient(${135 + (index * 20)}deg, #E71D73, #694092)`,
                                    border: '2px solid rgba(255, 255, 255, 0.3)'
                                }}
                            >
                                <div className="space-y-3">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-grow pr-2">
                                            <h3 className="text-lg font-bold uppercase mb-1 text-white">
                                                {item.game.title}
                                            </h3>
                                            <p className="text-sm mb-2 text-white/80">
                                                {format(new Date(item.game.game_date), 'd MMMM, EEEE', { locale: ru })} в {item.game.time}
                                            </p>
                                            <p className="font-semibold text-base text-white">
                                                {item.game.price_per_person} ₽ / чел.
                                            </p>
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={() => handleRemoveItem(item.game.id)} 
                                            className="text-red-300 hover:text-red-100 hover:bg-red-500/30 flex-shrink-0"
                                        >
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </div>
                                    
                                    <div className="flex justify-between items-center pt-3 border-t border-white/30">
                                        <div className="flex items-center gap-3">
                                            <Button 
                                                variant="outline" 
                                                size="icon" 
                                                onClick={() => handleParticipantsChange(item.game.id, item.participants - 1)}
                                                disabled={item.participants <= 1}
                                                className="w-8 h-8 rounded-lg border-white/30 text-white hover:bg-white/20"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </Button>
                                            <span className="text-lg font-bold min-w-[3rem] text-center text-white">
                                                {item.participants} чел.
                                            </span>
                                            <Button 
                                                variant="outline" 
                                                size="icon" 
                                                onClick={() => handleParticipantsChange(item.game.id, item.participants + 1)}
                                                className="w-8 h-8 rounded-lg border-white/30 text-white hover:bg-white/20"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xl font-black text-white">
                                                {item.participants * item.game.price_per_person} ₽
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Форма заказа */}
                    <div 
                        className="rounded-2xl p-6 shadow-xl"
                        style={{
                            background: 'linear-gradient(135deg, #694092, #E71D73)',
                            border: '2px solid rgba(255, 255, 255, 0.3)'
                        }}
                    >
                        <h2 className="text-xl font-bold mb-6 uppercase tracking-wide text-white text-center">
                            Данные для оплаты
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input 
                                placeholder="Ваше имя" 
                                name="name" 
                                required 
                                value={form.name} 
                                onChange={handleFormChange} 
                                className="rounded-xl h-12 text-base bg-white/20 border-white/30 text-white placeholder:text-white/60"
                            />
                            <Input 
                                placeholder="Название команды" 
                                name="team" 
                                required 
                                value={form.team} 
                                onChange={handleFormChange} 
                                className="rounded-xl h-12 text-base bg-white/20 border-white/30 text-white placeholder:text-white/60"
                            />
                            <Input 
                                type="tel" 
                                placeholder="Телефон" 
                                name="phone" 
                                required 
                                value={form.phone} 
                                onChange={handleFormChange} 
                                className="rounded-xl h-12 text-base bg-white/20 border-white/30 text-white placeholder:text-white/60"
                            />
                            <Textarea 
                                placeholder="Комментарий" 
                                name="comment" 
                                value={form.comment} 
                                onChange={handleFormChange} 
                                className="rounded-xl min-h-[100px] bg-white/20 border-white/30 text-white placeholder:text-white/60"
                            />

                            <div className="pt-4 space-y-3 border-t border-white/30">
                                <div className="flex items-end gap-2">
                                    <div className="flex-grow">
                                        <Label htmlFor="promo" className="text-sm uppercase tracking-wide text-white/80">
                                            Промокод
                                        </Label>
                                        <Input 
                                            id="promo" 
                                            placeholder="PROMO2024" 
                                            value={promoCodeInput} 
                                            onChange={e => setPromoCodeInput(e.target.value)} 
                                            disabled={!!appliedPromo} 
                                            className="rounded-xl h-12 bg-white/20 border-white/30 text-white placeholder:text-white/60"
                                        />
                                    </div>
                                    <Button 
                                        type="button" 
                                        onClick={handleApplyPromo} 
                                        disabled={!!appliedPromo || !promoCodeInput} 
                                        className="rounded-xl h-12 px-4 font-bold"
                                        style={{backgroundColor: theme.accent_color_1, color: theme.calendar_selected_text}}
                                    >
                                        {appliedPromo ? <CheckCircle className="w-4 h-4" /> : 'Применить'}
                                    </Button>
                                </div>
                                {appliedPromo && (
                                    <p className="text-sm text-green-300 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4"/> 
                                        Скидка {appliedPromo.value}{appliedPromo.discount_type === 'percentage' ? '%' : '₽'} применена
                                    </p>
                                )}
                                {promoError && (
                                    <p className="text-sm text-red-300 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4"/> {promoError}
                                    </p>
                                )}
                            </div>

                            <div className="pt-4 border-t space-y-3 border-white/30">
                                <div className="flex justify-between text-lg text-white/80">
                                    <span>Сумма:</span><span>{subtotal.toFixed(2)} ₽</span>
                                </div>
                                {appliedPromo && (
                                    <div className="flex justify-between text-lg text-green-300">
                                        <span>Скидка:</span><span>- {discountAmount.toFixed(2)} ₽</span>
                                    </div>
                                )}
                                <div className="text-2xl font-black flex justify-between items-center pt-2 text-white">
                                    <span>ИТОГО:</span>
                                    <span className="text-white">{totalAmount.toFixed(2)} ₽</span>
                                </div>
                            </div>

                            <Button 
                                type="submit" 
                                disabled={isSubmitting} 
                                size="lg" 
                                className="w-full font-black text-lg rounded-xl py-6 bg-white/20 hover:bg-white/30 text-white border-2 border-white/30 shadow-lg"
                            >
                                {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin"/> : null}
                                {isSubmitting ? 'СОЗДАЕМ ЗАКАЗ...' : 'ОФОРМИТЬ И ОПЛАТИТЬ'}
                            </Button>
                        </form>
                    </div>
                </div>

                {/* Десктопная версия */}
                <div className="hidden lg:grid lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-4">
                        {cart.map((item, index) => (
                            <div 
                                key={item.game.id} 
                                className="p-4 rounded-3xl shadow-xl"
                                style={{
                                    background: `linear-gradient(${135 + (index * 20)}deg, #E71D73, #694092)`,
                                    border: '2px solid rgba(255, 255, 255, 0.3)'
                                }}
                            >
                                <div className="flex items-center justify-between gap-6">
                                    <div className="flex-grow">
                                        <h3 className="text-xl font-bold uppercase mb-2 text-white">
                                            {item.game.title}
                                        </h3>
                                        <p className="mb-2 text-base text-white/80">
                                            {format(new Date(item.game.game_date), 'd MMMM, EEEE', { locale: ru })} в {item.game.time}
                                        </p>
                                        <p className="font-semibold text-lg text-white">
                                            {item.game.price_per_person} ₽ / чел.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-3">
                                            <Button 
                                                variant="outline" 
                                                size="icon" 
                                                onClick={() => handleParticipantsChange(item.game.id, item.participants - 1)}
                                                disabled={item.participants <= 1}
                                                className="w-10 h-10 rounded-xl border-white/30 text-white hover:bg-white/20"
                                            >
                                                <Minus className="w-5 h-5" />
                                            </Button>
                                            <span className="text-xl font-bold min-w-[4rem] text-center text-white">
                                                {item.participants} чел.
                                            </span>
                                            <Button 
                                                variant="outline" 
                                                size="icon" 
                                                onClick={() => handleParticipantsChange(item.game.id, item.participants + 1)}
                                                className="w-10 h-10 rounded-xl border-white/30 text-white hover:bg-white/20"
                                            >
                                                <Plus className="w-5 h-5" />
                                            </Button>
                                        </div>
                                        <div className="text-right w-24">
                                            <div className="text-2xl font-black text-white">
                                                {item.participants * item.game.price_per_person} ₽
                                            </div>
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={() => handleRemoveItem(item.game.id)} 
                                            className="text-red-300 hover:text-red-100 hover:bg-red-500/30"
                                        >
                                            <Trash2 className="w-5 h-5"/>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="lg:col-span-1">
                        <div 
                            className="rounded-3xl sticky top-28 p-6 shadow-xl"
                            style={{
                                background: 'linear-gradient(135deg, #694092, #E71D73)',
                                border: '2px solid rgba(255, 255, 255, 0.3)'
                            }}
                        >
                            <h2 className="text-2xl font-bold mb-6 uppercase tracking-wide text-white text-center">
                                Данные для оплаты
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <Input 
                                    placeholder="Ваше имя" 
                                    name="name" 
                                    required 
                                    value={form.name} 
                                    onChange={handleFormChange} 
                                    className="rounded-xl h-12 bg-white/20 border-white/30 text-white placeholder:text-white/60"
                                />
                                <Input 
                                    placeholder="Название команды" 
                                    name="team" 
                                    required 
                                    value={form.team} 
                                    onChange={handleFormChange} 
                                    className="rounded-xl h-12 bg-white/20 border-white/30 text-white placeholder:text-white/60"
                                />
                                <Input 
                                    type="tel" 
                                    placeholder="Телефон" 
                                    name="phone" 
                                    required 
                                    value={form.phone} 
                                    onChange={handleFormChange} 
                                    className="rounded-xl h-12 bg-white/20 border-white/30 text-white placeholder:text-white/60"
                                />
                                <Textarea 
                                    placeholder="Комментарий" 
                                    name="comment" 
                                    value={form.comment} 
                                    onChange={handleFormChange} 
                                    className="rounded-xl bg-white/20 border-white/30 text-white placeholder:text-white/60"
                                />

                                <div className="pt-4 space-y-4 border-t border-white/30">
                                    <div className="flex items-end gap-2">
                                        <div className="flex-grow">
                                            <Label htmlFor="promo" className="text-sm uppercase tracking-wide text-white/80">
                                                Промокод
                                            </Label>
                                            <Input 
                                                id="promo" 
                                                placeholder="PROMO2024" 
                                                value={promoCodeInput} 
                                                onChange={e => setPromoCodeInput(e.target.value)} 
                                                disabled={!!appliedPromo} 
                                                className="rounded-xl h-12 bg-white/20 border-white/30 text-white placeholder:text-white/60"
                                            />
                                        </div>
                                        <Button 
                                            type="button" 
                                            onClick={handleApplyPromo} 
                                            disabled={!!appliedPromo || !promoCodeInput} 
                                            className="rounded-xl h-12 px-6 font-bold"
                                            style={{backgroundColor: theme.accent_color_1, color: theme.calendar_selected_text}}
                                        >
                                            {appliedPromo ? <CheckCircle className="w-4 h-4" /> : 'Применить'}
                                        </Button>
                                    </div>
                                    {appliedPromo && (
                                        <p className="text-sm text-green-300 flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4"/> 
                                            Скидка {appliedPromo.value}{appliedPromo.discount_type === 'percentage' ? '%' : '₽'} применена
                                        </p>
                                    )}
                                    {promoError && (
                                        <p className="text-sm text-red-300 flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4"/> {promoError}
                                        </p>
                                    )}
                                </div>

                                <div className="pt-6 border-t space-y-3 border-white/30">
                                    <div className="flex justify-between text-lg text-white/80">
                                        <span>Сумма:</span><span>{subtotal.toFixed(2)} ₽</span>
                                    </div>
                                    {appliedPromo && (
                                        <div className="flex justify-between text-lg text-green-300">
                                            <span>Скидка:</span><span>- {discountAmount.toFixed(2)} ₽</span>
                                        </div>
                                    )}
                                    <div className="text-2xl font-black flex justify-between items-center text-white">
                                        <span>ИТОГО:</span>
                                        <span className="text-white">{totalAmount.toFixed(2)} ₽</span>
                                    </div>
                                </div>

                                <Button 
                                    type="submit" 
                                    disabled={isSubmitting} 
                                    size="lg" 
                                    className="w-full font-black text-lg rounded-xl py-6 bg-white/20 hover:bg-white/30 text-white border-2 border-white/30 shadow-lg"
                                >
                                    {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin"/> : null}
                                    {isSubmitting ? 'СОЗДАЕМ ЗАКАЗ...' : 'ОФОРМИТЬ И ОПЛАТИТЬ'}
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
