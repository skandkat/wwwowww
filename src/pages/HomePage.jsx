
import React, { useState, useEffect } from 'react';
import { Game } from '@/api/entities';
import { MonthlyTheme } from '@/api/entities/MonthlyTheme';
import { Button } from '@/components/ui/button';
import { Calendar } from "@/components/ui/calendar";
import { format, isEqual, startOfDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useToast } from '@/components/Toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import AvailabilitySwitch from '@/components/AvailabilitySwitch';

export default function HomePage() {
    const [allGames, setAllGames] = useState([]);
    const [filteredGames, setFilteredGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDates, setSelectedDates] = useState([]);
    const [cart, setCart] = useState([]);
    const { addToast, ToastContainer } = useToast();
    const { theme, getCardStyle } = useTheme();
    
    const [monthlyThemes, setMonthlyThemes] = useState(null);
    const [displayMonth, setDisplayMonth] = useState(new Date());

    const updateCart = (newCart) => {
        setCart(newCart);
        localStorage.setItem('wow-quiz-cart', JSON.stringify(newCart));
        window.dispatchEvent(new Event('cartUpdated'));
    };
    
    useEffect(() => {
        const storedCart = JSON.parse(localStorage.getItem('wow-quiz-cart') || '[]');
        setCart(storedCart);
        
        async function fetchData() {
            setIsLoading(true);
            const today = new Date().toISOString().split('T')[0];
            const [futureGames, themesData] = await Promise.all([
                Game.filter({ game_date: { '$gte': today } }, 'game_date'),
                MonthlyTheme.list()
            ]);
            
            setAllGames(futureGames);
            setFilteredGames(futureGames);
            
            const themesMap = new Map(themesData.map(t => [t.month_index, t]));
            setMonthlyThemes(themesMap);
            
            setIsLoading(false);
        }
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedDates.length === 0) {
            setFilteredGames(allGames);
        } else {
            const gamesOnSelectedDates = allGames.filter(game => 
                selectedDates.some(selectedDate => 
                    isEqual(startOfDay(new Date(game.game_date)), startOfDay(selectedDate))
                )
            );
            setFilteredGames(gamesOnSelectedDates);
        }
    }, [selectedDates, allGames]);

    const handleAddToCart = (game) => {
        if (game.availability === 'sold_out') {
            addToast('К сожалению, на эту игру мест больше нет 😔', 'error');
            return;
        }
        const existingItem = cart.find(item => item.game.id === game.id);
        if (existingItem) return;

        const newCart = [...cart, { game, participants: 1 }];
        updateCart(newCart);
        addToast(`${game.title} добавлена в корзину!`, 'success');
    };
    
    const isGameInCart = (gameId) => cart.some(item => item.game.id === gameId);

    const activeTheme = monthlyThemes?.get(displayMonth.getMonth());

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center p-10">
                <Loader2 className="w-12 h-12 animate-spin mb-4" style={{color: theme.accent_color_1}} />
                <h2 className="text-2xl font-bold" style={{color: theme.text_primary_color}}>
                    Загружаем актуальные игры...
                </h2>
            </div>
        )
    }

    return (
        <div>
            <ToastContainer />
            <div className="max-w-7xl mx-auto p-4 md:p-10">
                <div className="text-center mb-12">
                    <h1 
                        className="text-6xl md:text-8xl font-black font-code-pro leading-tight mb-4 uppercase"
                        style={{
                            color: theme.text_primary_color,
                            WebkitTextStroke: `2px ${theme.text_primary_color}20`,
                            textShadow: `
                                0px 4px 20px rgba(0, 0, 0, 0.4),
                                0px 0px 0px ${theme.text_primary_color}
                            `
                        }}
                    >
                        РАСПИСАНИЕ <span style={{color: theme.accent_color_1}}>ИГР</span>
                    </h1>
                    <p className="text-xl mt-3 max-w-2xl mx-auto" style={{color: theme.text_secondary_color}}>
                        Выберите одну или несколько игр и оплатите участие
                    </p>
                </div>
                
                <div className="flex flex-col items-center gap-12">
                    <div className="w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative group border" style={{borderColor: theme.card_border_color}}>
                        {activeTheme && (
                            <div 
                                className="absolute inset-0 transition-all duration-500 ease-in-out group-hover:scale-110"
                                style={{
                                    backgroundImage: `url(${activeTheme.background_image_url})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                }}
                            />
                        )}
                        {/* The dark overlay is now removed to show the background image clearly */}
                        <div className="relative p-6 bg-black/30">
                            <h3 
                                className="text-lg font-bold mb-4 uppercase tracking-wider text-center text-white"
                                style={{textShadow: '1px 1px 3px rgba(0,0,0,0.7)'}}
                            >
                                ФИЛЬТР ПО ДАТЕ
                            </h3>
                            <div className="flex justify-center">
                                <Calendar
                                    mode="multiple"
                                    selected={selectedDates}
                                    onSelect={setSelectedDates}
                                    locale={ru}
                                    className="w-full border-0"
                                    month={displayMonth}
                                    onMonthChange={setDisplayMonth}
                                    classNames={{
                                        caption: "flex justify-center pt-1 relative items-center",
                                        caption_label: "text-base font-bold text-white",
                                        nav: "space-x-1 flex items-center",
                                        nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-white",
                                        table: "w-full border-collapse space-y-1",
                                        head_row: "flex",
                                        head_cell: "text-gray-300 rounded-md w-9 font-normal text-[0.8rem]",
                                        row: "flex w-full mt-2",
                                        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                                        day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 text-white rounded-md hover:bg-white/20 transition-colors",
                                        day_selected: `bg-[${theme.calendar_selected_bg}] text-[${theme.calendar_selected_text}] hover:bg-[${theme.calendar_selected_bg}] focus:bg-[${theme.calendar_selected_bg}]`,
                                        day_today: "bg-white/10 text-white rounded-md",
                                        day_outside: "text-white/40 opacity-50",
                                        day_disabled: "text-white/30 opacity-50",
                                        day_hidden: "invisible",
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className="w-full">
                        <AnimatePresence>
                            {selectedDates.length === 0 && (
                                <motion.h2 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-3xl font-bold uppercase text-center mb-8"
                                    style={{color: theme.text_primary_color}}
                                >
                                    Все игры
                                </motion.h2>
                            )}
                        </AnimatePresence>

                        {filteredGames.length > 0 ? (
                            <div className="space-y-6">
                                <AnimatePresence>
                                    {filteredGames.map(game => (
                                        <motion.div
                                            key={game.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -20 }}
                                            layout
                                            className="relative game-card-group"
                                        >
                                            <div 
                                                className="rounded-3xl shadow-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-3xl flex items-stretch justify-between gap-4 overflow-hidden relative group"
                                                style={{
                                                    border: `${theme.card_border_width}px solid ${isGameInCart(game.id) ? theme.game_card_in_cart_border : theme.card_border_color}`,
                                                }}
                                            >
                                                <div 
                                                    className="absolute inset-0 transition-transform duration-500 group-hover:scale-110"
                                                    style={{
                                                        backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/1ce925bd3___.jpg)',
                                                        backgroundSize: 'cover',
                                                        backgroundPosition: 'center',
                                                    }}
                                                />
                                                
                                                <div 
                                                    className="absolute inset-0"
                                                    style={{
                                                        backgroundColor: theme.glass_effect_enabled 
                                                            ? `rgba(255, 255, 255, ${theme.glass_opacity})` 
                                                            : theme.card_background_color,
                                                        backdropFilter: theme.glass_effect_enabled 
                                                            ? `saturate(${theme.glass_saturation}) brightness(${theme.glass_brightness})`
                                                            : 'none',
                                                        WebkitBackdropFilter: theme.glass_effect_enabled 
                                                            ? `saturate(${theme.glass_saturation}) brightness(${theme.glass_brightness})`
                                                            : 'none',
                                                    }}
                                                />
                                                
                                                {theme.card_inner_glow && (
                                                    <div 
                                                        className="absolute inset-0 rounded-3xl"
                                                        style={{
                                                            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                                                        }}
                                                    />
                                                )}

                                                <div className="relative p-6 flex-grow">
                                                    <div className="flex items-center gap-4 mb-2">
                                                        <h3 
                                                            className="text-lg font-bold uppercase font-code-pro"
                                                            style={{color: theme.game_card_title_color}}
                                                        >
                                                            {game.title}
                                                        </h3>
                                                    </div>
                                                    
                                                    <p className="font-bold text-lg mb-1" style={{color: theme.game_card_date_color}}>
                                                        {format(new Date(game.game_date), 'd MMMM', { locale: ru })} {game.time}
                                                    </p>
                                                    <p className="font-bold text-lg mb-3" style={{color: theme.game_card_venue_color}}>
                                                        {game.venue}
                                                    </p>
                                                    <p className="text-xl font-black" style={{color: theme.game_card_price_color}}>
                                                        {game.price_per_person} ₽ / ЧЕЛ.
                                                    </p>
                                                </div>
                                                
                                                <div className="relative flex-shrink-0 p-6 flex flex-col items-center justify-center gap-4">
                                                    <AvailabilitySwitch available={game.availability === 'available'} />
                                                    {isGameInCart(game.id) ? (
                                                        <Button 
                                                            disabled 
                                                            className="font-bold cursor-default" 
                                                            style={{
                                                                backgroundColor: theme.accent_color_1,
                                                                color: theme.calendar_selected_text,
                                                                border: `1px solid ${theme.accent_color_1}`
                                                            }}
                                                        >
                                                            В КОРЗИНЕ
                                                        </Button>
                                                    ) : (
                                                        <Button 
                                                            onClick={() => handleAddToCart(game)} 
                                                            disabled={game.availability === 'sold_out'}
                                                            className="font-bold transition-all duration-300 hover:scale-105"
                                                            style={{
                                                                backgroundColor: theme.accent_color_2,
                                                                color: '#ffffff'
                                                            }}
                                                        >
                                                            {game.availability === 'sold_out' ? 'ЗАПИСАТЬСЯ В РЕЗЕРВ' : 'В КОРЗИНУ'}
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div 
                                className="text-center py-16 px-6 rounded-3xl shadow-2xl"
                                style={getCardStyle()}
                            >
                                <h3 className="text-2xl font-bold mb-3" style={{color: theme.text_primary_color}}>
                                    Игр не найдено
                                </h3>
                                <p style={{color: theme.text_secondary_color}}>
                                    Попробуйте выбрать другие даты в календаре.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
