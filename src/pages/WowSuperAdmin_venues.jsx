
import React, { useState, useEffect } from 'react';
import { Venue } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Pencil, Loader2 } from 'lucide-react';
import AdminAuth from '@/components/AdminAuth';
import AdminLayout from '@/components/AdminLayout';

export default function WowSuperAdminVenuesPage() {
    const [venues, setVenues] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingVenue, setEditingVenue] = useState(null);
    const [form, setForm] = useState({ abbreviation: '', full_name: '', address: '' });

    useEffect(() => {
        loadVenues();
    }, []);

    const loadVenues = async () => {
        setIsLoading(true);
        const allVenues = await Venue.list();
        setVenues(allVenues);
        setIsLoading(false);
    };

    const handleEdit = (venue) => {
        setEditingVenue(venue);
        setForm({
            abbreviation: venue.abbreviation,
            full_name: venue.full_name,
            address: venue.address
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingVenue(null);
        setForm({ abbreviation: '', full_name: '', address: '' });
    };

    const handleDelete = async (venueId) => {
        if (window.confirm('Вы уверены, что хотите удалить эту площадку? Это может повлиять на существующие игры.')) {
            await Venue.delete(venueId);
            await loadVenues();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        if (editingVenue) {
            await Venue.update(editingVenue.id, form);
        } else {
            await Venue.create(form);
        }
        await loadVenues();
        handleCancelEdit();
        setIsSubmitting(false);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    return (
        <AdminAuth>
            <AdminLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold">Управление площадками</h1>
                        <p className="text-gray-500">Добавьте, отредактируйте или удалите площадки для проведения игр.</p>
                    </div>

                    <Card>
                        <CardHeader><CardTitle>{editingVenue ? 'Редактировать площадку' : 'Добавить новую площадку'}</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid md:grid-cols-3 gap-4">
                                    <Input name="abbreviation" placeholder="Аббревиатура (напр. BBQ)" value={form.abbreviation} onChange={handleFormChange} required />
                                    <Input name="full_name" placeholder="Полное название" value={form.full_name} onChange={handleFormChange} required />
                                    <Input name="address" placeholder="Адрес" value={form.address} onChange={handleFormChange} required />
                                </div>
                                <div className="flex justify-end gap-2">
                                    {editingVenue && <Button type="button" variant="ghost" onClick={handleCancelEdit}>Отмена</Button>}
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        {editingVenue ? 'Сохранить изменения' : 'Добавить площадку'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Список площадок</CardTitle></CardHeader>
                        <CardContent>
                            {isLoading ? <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div> : (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Аббр.</TableHead>
                                                <TableHead>Полное название</TableHead>
                                                <TableHead>Адрес</TableHead>
                                                <TableHead className="text-right">Действия</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {venues.map(venue => (
                                                <TableRow key={venue.id}>
                                                    <TableCell className="font-medium">{venue.abbreviation}</TableCell>
                                                    <TableCell>{venue.full_name}</TableCell>
                                                    <TableCell>{venue.address}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(venue)}><Pencil className="w-4 h-4" /></Button>
                                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(venue.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                            {venues.length === 0 && !isLoading && <p className="text-center text-gray-500 py-4">Площадки еще не добавлены.</p>}
                        </CardContent>
                    </Card>
                </div>
            </AdminLayout>
        </AdminAuth>
    );
}
