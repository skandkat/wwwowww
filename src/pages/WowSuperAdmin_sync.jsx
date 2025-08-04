
import React, { useState, useEffect } from 'react';
import { Game } from '@/api/entities';
import { Venue } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, AlertCircle, Loader2, Calendar, MapPin, Clock, Tag, Upload, Building2, Copy, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import AdminAuth from '@/components/AdminAuth';
import AdminLayout from '@/components/AdminLayout';

export default function WowSuperAdminSyncPage() {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [result, setResult] = useState(null);
    const [pastedData, setPastedData] = useState('');

    useEffect(() => {
        loadGames();
    }, []);

    const loadGames = async () => {
        setIsLoading(true);
        const today = new Date().toISOString().split('T')[0];
        const futureGames = await Game.filter({ game_date: { '$gte': today } }, 'game_date');
        setGames(futureGames);
        setIsLoading(false);
    };

    const handleParseAndSync = async () => {
        setIsSyncing(true);
        setResult(null);

        const venues = await Venue.list();
        if (venues.length === 0) {
            setResult({ type: 'error', message: 'Не добавлено ни одной площадки. Сначала добавьте площадки в разделе "Управление площадками".' });
            setIsSyncing(false);
            return;
        }
        const venueMap = new Map(venues.map(v => [v.abbreviation.toUpperCase(), v]));

        if (!pastedData.trim()) {
            setResult({ type: 'error', message: 'Поле для данных пустое. Пожалуйста, вставьте данные из таблицы.' });
            setIsSyncing(false);
            return;
        }

        const rows = pastedData.trim().split('\n');
        const parsedGames = [];
        const errors = [];

        rows.forEach((row, index) => {
            const columns = row.split('\t');
            if (columns.length < 6) {
                errors.push(`Строка ${index + 1}: Недостаточно колонок (ожидается 6, получено ${columns.length}).`);
                return;
            }
            
            const [dateStr, _dayOfWeek, timeStr, venueAbbr, title, priceStr] = columns.map(c => c.trim());

            if (!dateStr || !timeStr || !venueAbbr || !title || !priceStr) {
                 errors.push(`Строка ${index + 1}: одна из ячеек пуста. Все 6 колонок должны быть заполнены.`);
                 return;
            }

            const venueData = venueMap.get(venueAbbr.toUpperCase());
            if (!venueData) {
                errors.push(`Строка ${index + 1}: Не найдена площадка с аббревиатурой "${venueAbbr}". Проверьте раздел "Управление площадками".`);
                return;
            }
            
            const price = parseInt(priceStr.replace(/\D/g, ''), 10);
            if (isNaN(price)) {
                 errors.push(`Строка ${index + 1}: Неверная цена "${priceStr}".`);
                 return;
            }
            
            // Assuming current year for month/day dates. This might need adjustment for cross-year syncs.
            const [day, month] = dateStr.split('/');
            const game_date = `${new Date().getFullYear()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            
            parsedGames.push({
                title, game_date, time: timeStr, 
                venue: venueData.full_name, 
                address: venueData.address,
                price_per_person: price,
                full_description: `${title} - ${game_date}, ${timeStr}, ${venueData.full_name}`
            });
        });

        if (parsedGames.length === 0) {
             setResult({ type: 'error', message: 'Не найдено ни одной корректной игры для добавления.\n\n' + errors.join('\n') });
             setIsSyncing(false);
             return;
        }

        try {
            const today = new Date().toISOString().split('T')[0];
            const existingGames = await Game.filter({ game_date: { '$gte': today } });
            
            const existingGamesSet = new Set(existingGames.map(g => `${g.game_date}-${g.title.trim()}`));
            
            const gamesToCreate = parsedGames.filter(g => !existingGamesSet.has(`${g.game_date}-${g.title.trim()}`));

            if (gamesToCreate.length > 0) {
                await Game.bulkCreate(gamesToCreate);
            }

            let message = `Синхронизация завершена! 🎉\nОбработано строк: ${rows.length}\nДобавлено новых игр: ${gamesToCreate.length}\nУже существуют в базе: ${parsedGames.length - gamesToCreate.length}`;
            let type = 'success';

            if(errors.length > 0) {
                message += `\n\nОбнаружены ошибки в ${errors.length} строках (они были пропущены):\n` + errors.join('\n');
                type = 'warning';
            }

            setResult({ type, message });

            await loadGames();
            setPastedData('');
        } catch (error) {
             setResult({ type: 'error', message: `Ошибка при сохранении в базу данных: ${error.message}` });
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <AdminAuth>
            <AdminLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold">Синхронизация игр</h1>
                        <p className="text-gray-500">Вставьте данные из Google Sheets для обновления расписания.</p>
                    </div>

                    <Card className="mb-6 bg-white border-gray-200 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3"><Copy className="w-6 h-6 text-blue-600" />Копи-паст синхронизация</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-sm text-gray-600 space-y-2 bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <p><strong>1.</strong> В Google-таблице выделите нужные игры.</p>
                                <p><strong>2.</strong> <strong>Важно:</strong> копировать нужно ровно 6 колонок: <br/> `Дата`, `День недели`, `Время`, `Место`, `Название игры`, `Стоимость участия`</p>
                                <p><strong>3.</strong> Нажмите Ctrl+C (или Cmd+C на Mac), чтобы скопировать данные.</p>
                                <p><strong>4.</strong> Вставьте скопированные данные в поле ниже (Ctrl+V или Cmd+V).</p>
                            </div>

                            <Textarea
                                placeholder="Вставьте сюда скопированные из таблицы строки..."
                                value={pastedData}
                                onChange={(e) => setPastedData(e.target.value)}
                                className="h-48 font-mono text-sm"
                            />
                            
                            <Button onClick={handleParseAndSync} disabled={isSyncing} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-base py-6">
                                {isSyncing ? (<><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Обрабатываем данные...</>) : (<><Upload className="w-5 h-5 mr-2" /> Обработать и синхронизировать</>)}
                            </Button>
                        </CardContent>
                    </Card>

                    {result && (
                        <Alert className={`mb-6 ${
                            result.type === 'success' ? 'bg-green-100 text-green-800 border-green-300' : 
                            result.type === 'warning' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : 
                            'bg-red-100 text-red-800 border-red-300'
                        }`}>
                            {result.type === 'success' ? <CheckCircle className="h-4 w-4" /> : 
                             result.type === 'warning' ? <AlertTriangle className="h-4 w-4" /> : 
                             <AlertCircle className="h-4 w-4" />}
                            <AlertDescription className="whitespace-pre-line font-medium">{result.message}</AlertDescription>
                        </Alert>
                    )}

                    <Card className="bg-white border-gray-200">
                        <CardHeader>
                            <CardTitle>Актуальные игры в базе ({games.length})</CardTitle>
                            <CardDescription>Список игр, которые увидят пользователи на главной странице.</CardDescription>
                        </CardHeader>
                        <CardContent className="max-h-96 overflow-y-auto space-y-3">
                            {isLoading ? (
                                <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
                            ) : games.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">Нет загруженных игр. Воспользуйтесь формой выше, чтобы их добавить! 🚀</p>
                            ) : (
                                games.map(game => (
                                    <div key={game.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                         <h3 className="font-bold text-gray-800">{game.title}</h3>
                                         <div className="text-sm text-gray-500 mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                                            <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{format(new Date(game.game_date), 'd MMMM, EEEE', { locale: ru })}</div>
                                            <div className="flex items-center gap-2"><Clock className="w-4 h-4" />{game.time}</div>
                                            <div className="flex items-center gap-2"><MapPin className="w-4 h-4" />{game.venue}</div>
                                            <div className="flex items-center gap-2"><Building2 className="w-4 h-4" />{game.address}</div>
                                            <div className="flex items-center gap-2 font-semibold text-blue-600 col-span-1 sm:col-span-2 mt-2 pt-2 border-t"><Tag className="w-4 h-4" />{game.price_per_person} ₽ / чел.</div>
                                         </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </AdminLayout>
        </AdminAuth>
    );
}
