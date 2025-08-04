import React from 'react';

const SMILE_URL = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/d2aac7459_20250804_0112__remix_01k1rzs3wkefcarzp5y74vynr6.png';
const SAD_URL = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/385ceb5a6_20250804_0112__remix_01k1rzs3whfpft5bx69hcjpk82.png';

export default function AvailabilitySwitch({ available }) {
    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-16 h-6 rounded-full bg-white/95 backdrop-blur-sm shadow-lg border border-white/20 flex items-center overflow-visible">
                <div 
                    className="absolute top-1/2 -translate-y-1/2 transition-all duration-300 ease-out"
                    style={{
                        left: available ? '-16px' : 'calc(100% - 32px)',
                    }}
                >
                    <img 
                        src={available ? SMILE_URL : SAD_URL} 
                        alt={available ? 'Места есть' : 'Мет нет'}
                        className="w-16 h-16 object-contain hover:scale-110 transition-transform duration-200"
                        style={{
                            filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.4))',
                        }}
                    />
                </div>
            </div>
             <span className="text-xs font-bold uppercase tracking-wider text-white">
                {available ? 'Места есть' : 'Мет нет'}
            </span>
        </div>
    );
}