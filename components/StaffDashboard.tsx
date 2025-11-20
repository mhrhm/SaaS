import React, { useState, useEffect } from 'react';
import { User, UserRole, Order, OrderStatus } from '../types';
import { getOrders, updateOrderStatus, saveOrder } from '../services/storageService';
import Reports from './Reports';
import { Filter, CheckCircle, Truck, ChefHat, DollarSign } from 'lucide-react';

interface Props {
  user: User;
}

const StaffDashboard: React.FC<Props> = ({ user }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'ALL'>('ALL');
  const [showReports, setShowReports] = useState(false);

  const refreshOrders = () => {
    setOrders(getOrders());
  };

  useEffect(() => {
    refreshOrders();
    // Simulate real-time polling
    const interval = setInterval(refreshOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    updateOrderStatus(orderId, newStatus);
    refreshOrders();
  };

  const handleAddDeliveryFee = (orderId: string) => {
    const fee = prompt('لطفا مبلغ هزینه پیک را وارد کنید (تومان):', '50000');
    if (fee) {
      const order = orders.find(o => o.id === orderId);
      if (order) {
        order.deliveryFee = parseInt(fee);
        order.status = OrderStatus.PROCESSING; // Mark as processed by Sales
        saveOrder(order);
        refreshOrders();
      }
    }
  };

  // Filter logic based on Role
  const filteredOrders = orders.filter(order => {
    // Global Filter
    if (filterStatus !== 'ALL' && order.status !== filterStatus) return false;

    // Role-based visibility
    switch (user.role) {
      case UserRole.SALES_MANAGER:
        // Sees PENDING, PROCESSING, or if looking up history
        return true; 
      case UserRole.PRODUCTION_SUPERVISOR:
        // Primarily sees IN_PRODUCTION, but can see others
        return order.status === OrderStatus.IN_PRODUCTION || filterStatus === 'ALL';
      case UserRole.CASHIER_MANAGER:
        // Primarily sees READY, COMPLETED
        return true;
      case UserRole.PLATFORM_ADMIN:
        return true;
      default:
        return false;
    }
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Newest first

  const renderActionButtons = (order: Order) => {
    switch (user.role) {
      case UserRole.SALES_MANAGER:
        return (
          <div className="flex gap-2 mt-4">
            {order.status === OrderStatus.PENDING && order.isDelivery && !order.deliveryFee && (
              <button 
                onClick={() => handleAddDeliveryFee(order.id)}
                className="bg-blue-50 text-blue-600 px-3 py-1 rounded border border-blue-200 text-sm hover:bg-blue-100"
              >
                تعیین هزینه پیک
              </button>
            )}
            {(order.status === OrderStatus.PENDING || order.status === OrderStatus.PROCESSING) && (
              <button 
                onClick={() => handleStatusChange(order.id, OrderStatus.IN_PRODUCTION)}
                className="bg-brand-600 text-white px-4 py-1 rounded text-sm hover:bg-brand-700 flex items-center gap-2"
              >
                <ChefHat className="w-4 h-4" />
                ارجاع به تولید
              </button>
            )}
          </div>
        );
      case UserRole.PRODUCTION_SUPERVISOR:
        return order.status === OrderStatus.IN_PRODUCTION ? (
          <button 
            onClick={() => handleStatusChange(order.id, OrderStatus.READY)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2 mt-4 w-full justify-center"
          >
            <CheckCircle className="w-4 h-4" />
            تولید شد (آماده تحویل)
          </button>
        ) : null;
      case UserRole.CASHIER_MANAGER:
        return order.status === OrderStatus.READY ? (
          <button 
            onClick={() => handleStatusChange(order.id, OrderStatus.COMPLETED)}
            className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900 flex items-center gap-2 mt-4 w-full justify-center"
          >
            <DollarSign className="w-4 h-4" />
            تسویه و بستن سفارش
          </button>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {user.role === UserRole.SALES_MANAGER && 'پنل مدیریت فروش'}
            {user.role === UserRole.PRODUCTION_SUPERVISOR && 'پنل سرپرست تولید'}
            {user.role === UserRole.CASHIER_MANAGER && 'پنل صندوق و مدیریت'}
            {user.role === UserRole.PLATFORM_ADMIN && 'پنل ادمین کل (SaaS)'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">خوش آمدید، {user.name}</p>
        </div>

        <div className="flex gap-2">
          {user.role === UserRole.CASHIER_MANAGER && (
            <button 
              onClick={() => setShowReports(!showReports)}
              className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              {showReports ? 'مشاهده سفارشات' : 'گزارشات مالی'}
            </button>
          )}
        </div>
      </div>

      {showReports && user.role === UserRole.CASHIER_MANAGER ? (
        <Reports orders={orders} />
      ) : (
        <>
          {/* Filtering */}
          <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-gray-500">
              <Filter className="w-5 h-5" />
              <span>فیلتر وضعیت:</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['ALL', 'PENDING', 'IN_PRODUCTION', 'READY', 'COMPLETED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status as any)}
                  className={`px-3 py-1 rounded-full text-sm whitespace-nowrap ${
                    filterStatus === status 
                      ? 'bg-brand-500 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status === 'ALL' && 'همه'}
                  {status === 'PENDING' && 'جدید'}
                  {status === 'IN_PRODUCTION' && 'در حال تولید'}
                  {status === 'READY' && 'آماده'}
                  {status === 'COMPLETED' && 'تکمیل شده'}
                </button>
              ))}
            </div>
          </div>

          {/* Order Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-400 bg-white rounded-xl">
                سفارشی با این مشخصات یافت نشد.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.id} className={`bg-white rounded-xl shadow-sm border-t-4 p-6 flex flex-col justify-between
                  ${order.status === OrderStatus.PENDING ? 'border-yellow-400' : 
                    order.status === OrderStatus.IN_PRODUCTION ? 'border-purple-500' :
                    order.status === OrderStatus.READY ? 'border-green-500' : 'border-gray-300'
                  }
                `}>
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="font-bold text-lg">#{order.id}</span>
                      <span className="text-xs text-gray-500">{order.createdAt} | {order.createdTime}</span>
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-700">
                      <p><span className="text-gray-400">مشتری:</span> {order.customerName} ({order.customerPhone})</p>
                      <p><span className="text-gray-400">سفارش:</span> {order.type === 'CAKE' ? 'کیک' : order.type === 'PASTRY' ? 'شیرینی' : 'مخلوط'} - {order.weight} کیلو</p>
                      <p><span className="text-gray-400">تحویل:</span> {order.deliveryDate} ساعت {order.deliveryTime}</p>
                      {order.isDelivery && (
                        <div className="bg-gray-50 p-2 rounded text-xs mt-2">
                          <div className="flex items-center gap-1 text-orange-600 font-bold mb-1">
                            <Truck className="w-3 h-3" />
                            ارسال با پیک
                          </div>
                          <p>{order.deliveryAddress}</p>
                          <p className="mt-1 font-bold">هزینه پیک: {order.deliveryFee ? order.deliveryFee.toLocaleString() : 'تعیین نشده'}</p>
                        </div>
                      )}
                      {order.notes && (
                         <div className="bg-yellow-50 p-2 rounded text-xs mt-2 border border-yellow-100">
                           <span className="font-bold">توضیحات:</span> {order.notes}
                         </div>
                      )}
                      {order.sampleImageUrl && (
                        <div className="mt-2">
                          <img src={order.sampleImageUrl} alt="Sample" className="w-full h-32 object-cover rounded-lg" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between items-center font-bold text-lg mb-2">
                      <span>مبلغ کل:</span>
                      <span>{(order.totalPrice + (order.deliveryFee || 0)).toLocaleString()}</span>
                    </div>
                    {renderActionButtons(order)}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StaffDashboard;