import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

const ADMIN_PASSWORD = "WOWCRINGE";
const STORAGE_KEY = "admin_authenticated";

export default function AdminAuth({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (localStorage.getItem(STORAGE_KEY) === 'true') {
            setIsAuthenticated(true);
        }
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            localStorage.setItem(STORAGE_KEY, 'true');
            setIsAuthenticated(true);
            setError('');
        } else {
            setError('Неверный пароль. Попробуйте снова.');
        }
    };

    if (isAuthenticated) {
        return <>{children}</>;
    }

    return (
        <div className="flex items-center justify-center" style={{minHeight: 'calc(100vh - 250px)'}}>
            <Card className="w-full max-w-md mx-4 shadow-xl">
                <CardHeader className="text-center">
                    <ShieldCheck className="mx-auto h-12 w-12 text-blue-600" />
                    <CardTitle className="text-2xl font-bold">Доступ в админ-панель</CardTitle>
                    <CardDescription>Пожалуйста, введите пароль для продолжения</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <Input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="text-center text-lg bg-gray-100"
                        />
                        {error && (
                            <div className="flex items-center gap-2 text-sm text-red-600 font-medium p-2 bg-red-50 rounded-md">
                                <ShieldAlert className="h-4 w-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}
                        <Button type="submit" className="w-full font-bold text-base py-6">Войти</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}