
import React, { useState, useEffect } from 'react';
import { Game } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Calendar } from "@/components/ui/calendar";
import { format, isEqual, startOfDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useToast } from '@/components/Toast';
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
    const { theme, getBackgroundStyle } = useTheme();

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
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const futureGames = await Game.filter({ game_date: { '$gte': today.toISOString().split('T')[0] } }, 'game_date');
            setAllGames(futureGames);
            setFilteredGames(futureGames);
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
    
    const handleRemoveFromCart = (gameId) => {
        const newCart = cart.filter(item => item.game.id !== gameId);
        updateCart(newCart);
        addToast('Игра удалена из корзины', 'info');
    };

    const isGameInCart = (gameId) => cart.some(item => item.game.id === gameId);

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
                        className="text-4xl sm:text-6xl md:text-8xl font-black font-code-pro leading-tight mb-4 uppercase"
                        style={{
                            textShadow: '1px 1px 3px rgba(0,0,0,0.4)',
                            color: theme.text_primary_color
                        }}
                    >
                        <span style={{color: '#062E40'}}>РАСПИСАНИЕ</span> <span style={{color: theme.accent_color_1}}>ИГР</span>
                    </h1>
                    <p className="text-lg md:text-xl mt-3 max-w-2xl mx-auto" style={{color: theme.text_secondary_color}}>
                        Выберите одну или несколько игр и оплатите участие
                    </p>
                </div>
                
                <div className="flex flex-col items-center gap-8">
                    {/* Календарь */}
                    <div 
                        className="rounded-3xl overflow-hidden relative shadow-2xl" 
                        style={{
                            background: `linear-gradient(145deg, rgba(231, 29, 115, 0.16), rgba(105, 64, 146, 0.12), rgba(251, 191, 36, 0.16), rgba(231, 29, 115, 0.08))`,
                            backdropFilter: 'blur(15px) saturate(170%)',
                            WebkitBackdropFilter: 'blur(15px) saturate(170%)',
                            border: `1px solid ${theme.accent_color_1}`,
                            width: 'fit-content',
                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
                        }}
                    >
                        <div className="p-4 md:p-6">
                            <h3 
                                className="text-lg font-bold mb-4 uppercase tracking-wider text-center"
                                style={{color: theme.accent_color_1}}
                            >
                                ВЫБЕРИТЕ ДАТЫ
                            </h3>
                            <div className="flex justify-center">
                                <Calendar
                                    mode="multiple"
                                    selected={selectedDates}
                                    onSelect={setSelectedDates}
                                    locale={ru}
                                    className="border-0 p-0"
                                    formatters={{
                                        formatCaption: (date, options) => {
                                            const monthName = format(date, 'LLLL yyyy', { locale: ru });
                                            return monthName.charAt(0).toUpperCase() + monthName.slice(1);
                                        }
                                    }}
                                    classNames={{
                                        caption: "flex justify-center pt-1 relative items-center mb-4",
                                        caption_label: 'text-lg font-bold',
                                        nav: "space-x-1 flex items-center",
                                        nav_button: 'h-8 w-8 p-0 hover:opacity-80 transition-opacity rounded-lg',
                                        table: "w-full border-collapse space-y-1",
                                        head_row: "flex justify-center mb-2",
                                        head_cell: 'w-10 font-semibold text-sm text-center',
                                        row: "flex w-full mt-1 justify-center",
                                        cell: "h-10 w-10 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                                        day: `h-10 w-10 p-0 font-medium hover:bg-white/20 rounded-lg cursor-pointer flex items-center justify-center transition-all duration-200`,
                                        day_selected: 'font-bold shadow-md !bg-[var(--rdp-accent-color)] !text-[var(--rdp-selected-text-color)]',
                                        day_today: 'font-bold ring-2 ring-offset-2 ring-[var(--rdp-today-ring-color)]',
                                        day_outside: "opacity-40",
                                        day_disabled: "opacity-30",
                                        day_hidden: "invisible",
                                    }}
                                    style={{
                                        color: '#062E40',
                                        '--rdp-accent-color': theme.accent_color_1,
                                        '--rdp-selected-text-color': theme.calendar_selected_text || '#000000',
                                        '--rdp-today-ring-color': theme.accent_color_2,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className="w-full">
                        {selectedDates.length === 0 && (
                            <h2 className="text-3xl font-black font-code-pro mb-8 text-center uppercase tracking-wider" style={{color: '#062E40'}}>
                                Все игры
                            </h2>
                        )}

                        {filteredGames.length > 0 ? (
                            <div className="space-y-6">
                                {filteredGames.map((game, index) => (
                                    <div
                                        key={game.id}
                                        className="rounded-3xl transition-all duration-300 hover:scale-[1.01] overflow-hidden relative group p-6"
                                        style={{
                                            minHeight: '180px',
                                            background: `linear-gradient(${135 + (index * 15)}deg, #E71D73, #694092)`,
                                            border: `${theme.card_border_width}px solid ${isGameInCart(game.id) ? theme.game_card_in_cart_border : 'rgba(255, 255, 255, 0.2)'}`,
                                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
                                        }}
                                    >
                                        <div className="relative h-full flex flex-col justify-between">
                                            {/* Верхняя часть - Адаптивная под десктоп/мобайл */}
                                            <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                                                {/* Десктопная версия */}
                                                <div className="hidden md:flex w-full justify-between items-start">
                                                    <div 
                                                        className="relative rounded-r-full py-3 pr-6 pl-8 -ml-6"
                                                        style={{
                                                            backgroundColor: theme.accent_color_1,
                                                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.2)',
                                                        }}
                                                    >
                                                        <h3 
                                                            className="text-base sm:text-lg font-bold uppercase font-code-pro leading-tight text-left"
                                                            style={{color: '#062E40'}}
                                                        >
                                                            {game.title}
                                                        </h3>
                                                    </div>
                                                    <div className="flex-shrink-0">
                                                        <AvailabilitySwitch available={game.availability === 'available'} />
                                                    </div>
                                                </div>

                                                {/* Мобильная версия */}
                                                <div className="md:hidden w-full flex flex-col gap-3">
                                                    <div 
                                                        className="relative rounded-l-full py-3 pl-6 pr-8 -mr-6 ml-auto"
                                                        style={{
                                                            backgroundColor: theme.accent_color_1,
                                                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.2)',
                                                        }}
                                                    >
                                                        <h3 
                                                            className="text-lg font-bold uppercase font-code-pro leading-tight text-right"
                                                            style={{color: '#062E40'}}
                                                        >
                                                            {game.title}
                                                        </h3>
                                                    </div>
                                                    <div className="flex justify-start">
                                                        <AvailabilitySwitch available={game.availability === 'available'} />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Нижняя часть - Детали и кнопка */}
                                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                                                <div className="space-y-1">
                                                    <p className="font-bold text-lg" style={{color: theme.game_card_date_color}}>
                                                        {format(new Date(game.game_date), 'd MMMM, EEEE', { locale: ru })} в {game.time}
                                                    </p>
                                                    <p className="font-bold text-lg" style={{color: '#ffffff'}}>
                                                        {game.venue}
                                                    </p>
                                                    <p className="text-xl font-black" style={{color: theme.game_card_price_color}}>
                                                        {game.price_per_person} ₽ / ЧЕЛ.
                                                    </p>
                                                </div>
                                                
                                                <Button 
                                                    onClick={() => isGameInCart(game.id) ? handleRemoveFromCart(game.id) : handleAddToCart(game)}
                                                    disabled={game.availability === 'sold_out' && !isGameInCart(game.id)}
                                                    className="font-bold transition-all duration-300 hover:scale-105 px-6 py-3 rounded-xl text-base hover:opacity-90 w-full sm:w-auto"
                                                    style={{
                                                        backgroundColor: isGameInCart(game.id) ? theme.accent_color_2 : theme.accent_color_1,
                                                        color: '#062E40',
                                                        border: 'none'
                                                    }}
                                                >
                                                    {isGameInCart(game.id) ? 'В КОРЗИНЕ' : 'В КОРЗИНУ'}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div 
                                className="text-center py-16 px-6 rounded-3xl"
                                style={{
                                    background: 'linear-gradient(135deg, #E71D73, #694092)',
                                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)'
                                }}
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
