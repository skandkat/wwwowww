import React from 'react';
import { Calendar } from "@/components/ui/calendar";
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useTheme } from '@/components/ThemeProvider';

export default function AlternativeCalendar({ selectedDates, onSelect }) {
    const { theme } = useTheme();
    
    return (
        <div 
            className="rounded-2xl overflow-hidden relative shadow-xl" 
            style={{
                background: `linear-gradient(145deg, #E71D73, #694092)`,
                border: `3px solid rgba(255, 255, 255, 0.3)`,
                width: 'fit-content'
            }}
        >
            <div className="p-6">
                <h3 
                    className="text-xl font-black mb-6 uppercase tracking-wider text-center font-code-pro"
                    style={{color: '#ffffff'}}
                >
                    🗓️ ВЫБЕРИТЕ ДАТЫ
                </h3>
                <div className="flex justify-center">
                    <Calendar
                        mode="multiple"
                        selected={selectedDates}
                        onSelect={onSelect}
                        locale={ru}
                        className="border-0 p-0"
                        formatters={{
                            formatCaption: (date, options) => {
                                return format(date, 'LLLL yyyy', { locale: ru });
                            }
                        }}
                        classNames={{
                            caption: "flex justify-center pt-1 relative items-center mb-4",
                            caption_label: 'text-lg font-bold text-white',
                            nav: "space-x-1 flex items-center",
                            nav_button: 'h-8 w-8 p-0 hover:bg-white/20 transition-colors rounded-lg text-white',
                            table: "w-full border-collapse space-y-1",
                            head_row: "flex justify-center mb-2",
                            head_cell: 'w-10 font-semibold text-sm text-center text-white/80',
                            row: "flex w-full mt-1 justify-center",
                            cell: "h-10 w-10 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                            day: `h-10 w-10 p-0 font-medium text-white hover:bg-white/20 rounded-lg cursor-pointer flex items-center justify-center transition-all duration-200 border border-transparent hover:border-white/30`,
                            day_selected: 'font-bold shadow-lg !bg-white !text-[var(--rdp-selected-text-color)] border-white',
                            day_today: 'font-bold ring-2 ring-white/50 ring-offset-2 ring-offset-transparent',
                            day_outside: "opacity-40 text-white/40",
                            day_disabled: "opacity-30 text-white/30",
                            day_hidden: "invisible",
                        }}
                        style={{
                            '--rdp-selected-text-color': '#E71D73',
                        }}
                    />
                </div>
                <div className="mt-4 text-center">
                    <p className="text-xs text-white/70 uppercase tracking-wide">
                        Нажмите на дату для фильтрации игр
                    </p>
                </div>
            </div>
        </div>
    );
}