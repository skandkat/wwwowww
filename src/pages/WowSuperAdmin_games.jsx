import React, { useState, useEffect } from 'react';
import { Game } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Pencil, Loader2, Calendar, MapPin, Clock, Tag, ToggleLeft, ToggleRight, AlertTriangle, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import AdminAuth from '@/components/AdminAuth';
import AdminLayout from '@/components/AdminLayout';

export default function WowSuperAdminGamesPage() {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [bulkToggleStatus, setBulkToggleStatus] = useState('available');

    const loadGames = async () => {
        setIsLoading(true);
        const today = new Date().toISOString().split('T')[0];
        const futureGames = await Game.filter({ game_date: { '$gte': today } }, 'game_date');
        setGames(futureGames);
        setIsLoading(false);
    };

    useEffect(() => {
        loadGames();
    }, []);

    const handleDelete = async (gameId) => {
        if (window.confirm('Вы уверены, что хотите удалить эту игру?')) {
            await Game.delete(gameId);
            await loadGames();
        }
    };

    const handleToggleAvailability = async (game) => {
        const newStatus = game.availability === 'available' ? 'sold_out' : 'available';
        await Game.update(game.id, { availability: newStatus });
        await loadGames();
    };

    const handleBulkToggle = async () => {
        const targetStatusLabel = bulkToggleStatus === 'available' ? 'Места есть' : 'Мест нет';
        if (window.confirm(`Вы уверены, что хотите установить статус "${targetStatusLabel}" для ВСЕХ игр?`)) {
            setIsLoading(true);
            const allGames = await Game.filter({ game_date: { '$gte': new Date().toISOString().split('T')[0] } });
            const updates = allGames.map(game => Game.update(game.id, { availability: bulkToggleStatus }));
            await Promise.all(updates);
            setBulkToggleStatus(prev => prev === 'available' ? 'sold_out' : 'available');
            await loadGames();
        }
    };

    return (
        <AdminAuth>
            <AdminLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Управление играми</h1>
                        <p className="text-gray-500">Просмотр и изменение статусов наличия мест.</p>
                    </div>

                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <RefreshCw className="w-6 h-6 text-blue-600"/>
                                Массовое управление
                            </CardTitle>
                            <CardDescription>Изменить статус наличия мест сразу для всех предстоящих игр.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button onClick={handleBulkToggle}>
                                {bulkToggleStatus === 'available' ? 
                                    <><ToggleRight className="w-5 h-5 mr-2"/>Установить всем "Места есть"</> : 
                                    <><ToggleLeft className="w-5 h-5 mr-2"/>Установить всем "Мест нет"</>
                                }
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Список игр</CardTitle>
                            <CardDescription>Здесь отображаются все предстоящие игры.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Дата и время</TableHead>
                                            <TableHead>Название игры</TableHead>
                                            <TableHead>Площадка</TableHead>
                                            <TableHead>Статус</TableHead>
                                            <TableHead className="text-right">Действия</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {games.map(game => (
                                            <TableRow key={game.id}>
                                                <TableCell>
                                                    <div className="font-medium">{format(new Date(game.game_date), 'd MMM yyyy', { locale: ru })}</div>
                                                    <div className="text-sm text-gray-500">{game.time}</div>
                                                </TableCell>
                                                <TableCell>{game.title}</TableCell>
                                                <TableCell>{game.venue}</TableCell>
                                                <TableCell>
                                                    <Button 
                                                        variant={game.availability === 'available' ? 'secondary' : 'destructive'} 
                                                        size="sm" 
                                                        onClick={() => handleToggleAvailability(game)}
                                                        className="w-32 justify-start"
                                                    >
                                                        {game.availability === 'available' ? 
                                                            <><ToggleRight className="w-4 h-4 mr-2"/>Места есть</> : 
                                                            <><ToggleLeft className="w-4 h-4 mr-2"/>Мест нет</>
                                                        }
                                                    </Button>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(game.id)}>
                                                        <Trash2 className="w-4 h-4 text-red-500" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                            {games.length === 0 && !isLoading && <p className="text-center text-gray-500 py-4">Предстоящих игр нет.</p>}
                        </CardContent>
                    </Card>
                </div>
            </AdminLayout>
        </AdminAuth>
    );
}