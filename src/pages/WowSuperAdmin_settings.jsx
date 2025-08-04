import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Palette, Save, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AdminAuth from '@/components/AdminAuth';

const hexToHsl = (hex) => {
    hex = hex.replace(/^#/, '');
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0; // achromatic
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return `${(h * 360).toFixed(1)} ${s === 0 ? 0 : (s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`;
};

export default function WowSuperAdminSettingsPage() {
    const [primaryColor, setPrimaryColor] = useState('#7D40E2');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const savedColor = localStorage.getItem('wow-quiz-primary-color');
        if (savedColor) {
            setPrimaryColor(savedColor);
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem('wow-quiz-primary-color', primaryColor);
        const hslColor = hexToHsl(primaryColor);
        localStorage.setItem('wow-quiz-primary-color-hsl', hslColor);
        window.dispatchEvent(new Event('themeSettingsUpdated'));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <AdminAuth>
            <div className="max-w-2xl mx-auto p-4 md:p-10">
                <Link to={createPageUrl('WowSuperAdmin_sync')} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline mb-4">
                    <ArrowLeft className="w-4 h-4" />
                    Назад к панели управления
                </Link>
                <h1 className="text-4xl font-black font-code-pro text-gray-800 mb-4">Настройки сайта</h1>
                <p className="text-gray-500 mb-8">Управляйте внешним видом и другими параметрами вашего сайта.</p>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Palette/>Внешний вид</CardTitle>
                        <CardDescription>Изменения применятся на всем сайте в реальном времени.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <label htmlFor="primary-color" className="font-medium">Основной цвет</label>
                            <Input 
                                id="primary-color"
                                type="color" 
                                value={primaryColor}
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="w-16 h-10 p-1"
                            />
                            <Input 
                                type="text"
                                value={primaryColor}
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="w-32"
                            />
                        </div>
                         <Button onClick={handleSave}>
                            {saved ? <CheckCircle className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                            {saved ? 'Сохранено!' : 'Сохранить цвет'}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </AdminAuth>
    );
}