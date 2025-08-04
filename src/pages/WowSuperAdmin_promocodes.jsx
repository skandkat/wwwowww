import React, { useState, useEffect } from 'react';
import { Promocode } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Trash2, Pencil, Loader2 } from 'lucide-react';
import AdminAuth from '@/components/AdminAuth';
import AdminLayout from '@/components/AdminLayout';

export default function WowSuperAdminPromocodesPage() {
    const [promocodes, setPromocodes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ code: '', discount_type: 'percentage', value: '', is_active: true, description: '' });

    useEffect(() => {
        loadPromocodes();
    }, []);

    const loadPromocodes = async () => {
        setIsLoading(true);
        const allCodes = await Promocode.list('-created_date');
        setPromocodes(allCodes);
        setIsLoading(false);
    };

    const resetForm = () => {
        setEditing(null);
        setForm({ code: '', discount_type: 'percentage', value: '', is_active: true, description: '' });
    };

    const handleEdit = (code) => {
        setEditing(code);
        setForm({
            code: code.code,
            discount_type: code.discount_type,
            value: code.value,
            is_active: code.is_active,
            description: code.description || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (window.confirm('Вы уверены, что хотите удалить этот промокод?')) {
            await Promocode.delete(id);
            await loadPromocodes();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const dataToSend = { ...form, value: Number(form.value) };

        if (editing) {
            await Promocode.update(editing.id, dataToSend);
        } else {
            await Promocode.create(dataToSend);
        }
        await loadPromocodes();
        resetForm();
        setIsSubmitting(false);
    };

    return (
        <AdminAuth>
            <AdminLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Управление промокодами</h1>
                        <p className="text-gray-500">Создавайте и управляйте скидочными кодами.</p>
                    </div>

                    <Card>
                        <CardHeader><CardTitle>{editing ? 'Редактировать промокод' : 'Создать новый промокод'}</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <Input name="code" placeholder="Код (напр. WOW20)" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} required />
                                    <Input name="description" placeholder="Описание (для себя)" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                                </div>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <Select value={form.discount_type} onValueChange={v => setForm({...form, discount_type: v})}>
                                        <SelectTrigger><SelectValue placeholder="Тип скидки" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">Процент (%)</SelectItem>
                                            <SelectItem value="fixed_amount">Фикс. сумма (₽)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Input name="value" type="number" placeholder="Значение (напр. 10 или 500)" value={form.value} onChange={e => setForm({...form, value: e.target.value})} required />
                                </div>
                                <div className="flex items-center space-x-2 pt-2">
                                    <Switch id="is_active" checked={form.is_active} onCheckedChange={c => setForm({...form, is_active: c})} />
                                    <Label htmlFor="is_active">Промокод активен</Label>
                                </div>
                                <div className="flex justify-end gap-2">
                                    {editing && <Button type="button" variant="ghost" onClick={resetForm}>Отмена</Button>}
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        {editing ? 'Сохранить' : 'Создать'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Список промокодов</CardTitle></CardHeader>
                        <CardContent>
                            {isLoading ? <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div> : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Код</TableHead>
                                            <TableHead>Описание</TableHead>
                                            <TableHead>Скидка</TableHead>
                                            <TableHead>Статус</TableHead>
                                            <TableHead className="text-right">Действия</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {promocodes.map(p => (
                                            <TableRow key={p.id}>
                                                <TableCell className="font-mono font-bold">{p.code}</TableCell>
                                                <TableCell className="text-muted-foreground">{p.description}</TableCell>
                                                <TableCell>{p.value}{p.discount_type === 'percentage' ? '%' : ' ₽'}</TableCell>
                                                <TableCell>{p.is_active ? <span className="text-green-600">Активен</span> : <span className="text-gray-500">Неактивен</span>}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Pencil className="w-4 h-4" /></Button>
                                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </AdminLayout>
        </AdminAuth>
    );
}