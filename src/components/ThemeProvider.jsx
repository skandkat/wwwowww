
import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeSettings } from '@/api/entities';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const defaultTheme = {
    theme_name: 'Темное стекло',
    background_type: 'gradient',
    background_gradient_start: '#1e293b',
    background_gradient_end: '#334155',
    background_image_url: '',
    
    glass_effect_enabled: true,
    glass_opacity: 0.15,
    glass_blur: 20,
    glass_saturation: 1.8,
    glass_brightness: 1.2,
    
    card_background_color: '#ffffff',
    card_border_color: 'rgba(255, 255, 255, 0.3)',
    card_border_width: 1,
    card_shadow_enabled: true,
    card_inner_glow: true,
    
    text_primary_color: '#ffffff',
    text_secondary_color: '#cbd5e1',
    accent_color_1: '#fbbf24',
    accent_color_2: '#ef4444',
    
    calendar_text_color: '#ffffff',
    calendar_selected_bg: '#fbbf24',
    calendar_selected_text: '#1e293b',
    
    game_card_title_color: '#fbbf24',
    game_card_date_color: '#ffffff',
    game_card_venue_color: '#cbd5e1',
    game_card_price_color: '#ffffff',
    game_card_in_cart_border: '#ef4444',
    
    sold_out_badge_bg: '#ef4444',
    sold_out_badge_text: '#ffffff',
};

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(defaultTheme);

    const loadTheme = async () => {
        try {
            const settings = await ThemeSettings.list();
            if (settings.length > 0) {
                setTheme(settings[0]);
            }
        } catch (error) {
            console.error('Failed to load theme, using default.', error);
        }
    };
    
    useEffect(() => {
        loadTheme();
        window.addEventListener('themeUpdated', loadTheme);
        return () => window.removeEventListener('themeUpdated', loadTheme);
    }, []);

    const getBackgroundStyle = () => ({
        background: theme.background_type === 'image' && theme.background_image_url
            ? `url(${theme.background_image_url})`
            : `linear-gradient(135deg, ${theme.background_gradient_start} 0%, ${theme.background_gradient_end} 100%)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
    });

    const getCardStyle = () => {
        const hexToRgba = (hex, alpha) => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        };

        let cardStyle = {
            border: `${theme.card_border_width}px solid ${theme.card_border_color}`,
            // Removed borderRadius: '20px' to allow cards to determine their own border radius.
        };

        if (theme.glass_effect_enabled) {
            cardStyle = {
                ...cardStyle,
                backgroundColor: hexToRgba(theme.card_background_color, theme.glass_opacity),
                backdropFilter: `blur(${theme.glass_blur}px) saturate(${theme.glass_saturation}) brightness(${theme.glass_brightness})`,
                WebkitBackdropFilter: `blur(${theme.glass_blur}px) saturate(${theme.glass_saturation}) brightness(${theme.glass_brightness})`,
            };
        } else {
            cardStyle = {
                ...cardStyle,
                backgroundColor: theme.card_background_color,
            };
        }

        if (theme.card_shadow_enabled) {
            cardStyle.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05)';
        }

        if (theme.card_inner_glow) {
            cardStyle.boxShadow = (cardStyle.boxShadow || '') + ', inset 0 1px 0 rgba(255, 255, 255, 0.1)';
        }

        return cardStyle;
    };

    const value = { theme, setTheme, loadTheme, getBackgroundStyle, getCardStyle };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};
