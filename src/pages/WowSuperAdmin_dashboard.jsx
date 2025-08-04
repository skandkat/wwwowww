import React, { useState, useEffect } from 'react';
import { Game } from '@/api/entities';
import { Order } from '@/api/entities';
import { Venue } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Calendar, ShoppingCart, Building2, Tag, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AdminAuth from '@/components/AdminAuth';
import AdminLayout from '@/components/AdminLayout';

const StatCard = ({ title, value, icon: Icon, color }) => (
    <Card className="shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className={`h-4 w-4 text-muted-foreground ${color}`} />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
        </CardContent>
    </Card>
);

export default function WowSuperAdminDashboardPage() {
    const [stats, setStats] = useState({ games: 0, orders: 0, venues: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setIsLoading(true);
            try {
                const today = new Date().toISOString().split('T')[0];
                const [gamesData, ordersData, venuesData] = await Promise.all([
                    Game.filter({ game_date: { '$gte': today } }),
                    Order.list(),
                    Venue.list()
                ]);
                setStats({
                    games: gamesData.length,
                    orders: ordersData.length,
                    venues: venuesData.length,
                });
            } catch (error) {
                console.error("Failed to load stats:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <AdminAuth>
            <AdminLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Дашборд</h1>
                        <p className="text-gray-500">Обзор текущего состояния вашего квиза.</p>
                    </div>
                    {isLoading ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="w-8 h-8 animate-spin" />
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-3">
                            <StatCard title="Активных игр" value={stats.games} icon={Calendar} color="text-blue-500" />
                            <StatCard title="Всего заказов" value={stats.orders} icon={ShoppingCart} color="text-green-500" />
                            <StatCard title="Площадок" value={stats.venues} icon={Building2} color="text-purple-500" />
                        </div>
                    )}
                    <Card>
                        <CardHeader>
                            <CardTitle>Быстрый старт</CardTitle>
                            <CardDescription>Синхронизируйте игры из Google Sheets, чтобы обновить расписание.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Link to={createPageUrl('WowSuperAdmin_sync')}>
                                <Button size="lg">Перейти к синхронизации</Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </AdminLayout>
        </AdminAuth>
    );
}