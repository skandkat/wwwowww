
import React, { useState, useEffect } from 'react';
import { Order } from '@/api/entities';
import { OrderItem } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Check, X, Loader2 } from 'lucide-react';
import AdminAuth from '@/components/AdminAuth';
import AdminLayout from '@/components/AdminLayout';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function WowSuperAdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [orderItems, setOrderItems] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [expandedOrder, setExpandedOrder] = useState(null);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        setIsLoading(true);
        const allOrders = await Order.list('-created_date');
        setOrders(allOrders);
        setIsLoading(false);
    };

    const loadOrderItems = async (orderId) => {
        if (expandedOrder === orderId) {
            setExpandedOrder(null);
            return;
        }
        if (!orderItems[orderId]) {
            const items = await OrderItem.filter({ order_id: orderId });
            setOrderItems(prev => ({ ...prev, [orderId]: items }));
        }
        setExpandedOrder(orderId);
    };

    const updateOrderStatus = async (orderId, status) => {
        await Order.update(orderId, { status });
        await loadOrders();
    };

    const getStatusVariant = (status) => {
        switch (status) {
            case 'pending': return 'secondary';
            case 'paid': return 'default';
            case 'cancelled': return 'destructive';
            default: return 'outline';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'Ожидает';
            case 'paid': return 'Оплачен';
            case 'cancelled': return 'Отменен';
            default: return status;
        }
    };

    return (
        <AdminAuth>
            <AdminLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold">Управление заказами</h1>
                        <p className="text-gray-500">Просмотр и изменение статусов заказов.</p>
                    </div>
                    
                    {isLoading ? (
                        <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin" /></div>
                    ) : orders.length === 0 ? (
                        <Card><CardContent className="text-center py-8"><p>Заказов пока нет</p></CardContent></Card>
                    ) : (
                        <div className="space-y-4">
                            {orders.map(order => (
                                <Card key={order.id} className="transition-all duration-300">
                                    <CardContent className="p-4 md:p-6">
                                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                            <div className="flex-grow">
                                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                    <h3 className="font-bold text-lg text-gray-800">Заказ #{order.id.slice(-6)}</h3>
                                                    <Badge variant={getStatusVariant(order.status)}>{getStatusLabel(order.status)}</Badge>
                                                </div>
                                                <div className="grid md:grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600">
                                                    <p className="truncate"><strong>Команда:</strong> {order.team_name}</p>
                                                    <p className="truncate"><strong>Капитан:</strong> {order.customer_name}</p>
                                                    <p><strong>Телефон:</strong> {order.phone}</p>
                                                    <p><strong>Создан:</strong> {format(new Date(order.created_date), 'dd.MM.yy HH:mm', { locale: ru })}</p>
                                                    <p><strong>Сумма:</strong> {order.final_amount} ₽</p>
                                                    {order.promo_code && <p><strong>Промокод:</strong> {order.promo_code}</p>}
                                                </div>
                                                {order.comment && (
                                                    <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm"><strong>Комментарий:</strong> {order.comment}</div>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0 self-start md:self-center">
                                                <Button variant="outline" size="sm" onClick={() => loadOrderItems(order.id)}>
                                                    <Eye className="w-4 h-4 mr-0 sm:mr-2"/>
                                                    <span className="hidden sm:inline">{expandedOrder === order.id ? 'Скрыть' : 'Детали'}</span>
                                                </Button>
                                                {order.status === 'pending' && (
                                                    <>
                                                        <Button size="sm" onClick={() => updateOrderStatus(order.id, 'paid')} className="bg-green-600 hover:bg-green-700"><Check className="w-4 h-4"/></Button>
                                                        <Button variant="destructive" size="sm" onClick={() => updateOrderStatus(order.id, 'cancelled')}><X className="w-4 h-4"/></Button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        
                                        {expandedOrder === order.id && orderItems[order.id] && (
                                            <div className="mt-4 pt-4 border-t">
                                                <h4 className="font-semibold mb-3 text-gray-700">Игры в заказе:</h4>
                                                <div className="space-y-2">
                                                    {orderItems[order.id].map(item => (
                                                        <div key={item.id} className="bg-gray-50 rounded-lg p-3 flex justify-between items-center text-sm">
                                                            <div>
                                                                <p className="font-medium text-gray-800">{item.game_title}</p>
                                                                <p className="text-gray-600">{format(new Date(item.game_date), 'd MMM', { locale: ru })} • {item.participants_count} чел. × {item.price_per_person} ₽</p>
                                                            </div>
                                                            <div className="font-bold text-gray-800">{item.subtotal} ₽</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </AdminLayout>
        </AdminAuth>
    );
}
