import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameDay, isSameMonth } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function CustomCalendar({ selected, onSelect, month, onMonthChange }) {
    const [currentMonth, setCurrentMonth] = useState(month || new Date());

    const handlePrevMonth = () => {
        const newMonth = subMonths(currentMonth, 1);
        setCurrentMonth(newMonth);
        if (onMonthChange) onMonthChange(newMonth);
    };

    const handleNextMonth = () => {
        const newMonth = addMonths(currentMonth, 1);
        setCurrentMonth(newMonth);
        if (onMonthChange) onMonthChange(newMonth);
    };

    const handleDateClick = (date) => {
        if (onSelect) {
            const newSelected = selected ? [...selected] : [];
            const existingIndex = newSelected.findIndex(d => isSameDay(d, date));
            
            if (existingIndex >= 0) {
                newSelected.splice(existingIndex, 1);
            } else {
                newSelected.push(date);
            }
            
            onSelect(newSelected);
        }
    };

    const isSelected = (date) => {
        return selected && selected.some(d => isSameDay(d, date));
    };

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const dateFormat = "d";
    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
        for (let i = 0; i < 7; i++) {
            const cloneDay = day;
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isSelectedDay = isSelected(day);
            const isToday = isSameDay(day, new Date());

            days.push(
                <div
                    key={day}
                    className={`
                        w-9 h-9 flex items-center justify-center text-sm cursor-pointer transition-all duration-200 rounded-md
                        ${isCurrentMonth ? 'text-white hover:bg-white/20' : 'text-white/30'}
                        ${isSelectedDay ? 'bg-white text-black font-bold' : ''}
                        ${isToday && !isSelectedDay ? 'bg-white/10 font-bold' : ''}
                    `}
                    onClick={() => isCurrentMonth && handleDateClick(cloneDay)}
                >
                    {format(day, dateFormat)}
                </div>
            );
            day = addDays(day, 1);
        }
        rows.push(
            <div className="flex w-full justify-between" key={day}>
                {days}
            </div>
        );
        days = [];
    }

    return (
        <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <button 
                    onClick={handlePrevMonth}
                    className="p-1 text-white/70 hover:text-white transition-colors"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                
                <h2 className="text-base font-bold text-white">
                    {format(currentMonth, 'LLLL yyyy', { locale: ru }).toUpperCase()}
                </h2>
                
                <button 
                    onClick={handleNextMonth}
                    className="p-1 text-white/70 hover:text-white transition-colors"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Week days */}
            <div className="flex justify-between mb-2">
                {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map(day => (
                    <div key={day} className="w-9 text-center text-white/70 text-xs font-bold uppercase">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar body */}
            <div className="space-y-1">
                {rows}
            </div>
        </div>
    );
}