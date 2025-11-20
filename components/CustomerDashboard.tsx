import React, { useState, useEffect } from 'react';
import { User, OrderType, OrderStatus, PER_KG_PRICE, Order } from '../types';
import { saveOrder, getOrders } from '../services/storageService';
import { suggestCakeIdeas } from '../services/geminiService';
import { Upload, Truck, Store, Sparkles } from 'lucide-react';

interface Props {
  user: User;
}

const CustomerDashboard: React.FC<Props> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'NEW_ORDER' | 'HISTORY'>('NEW_ORDER');
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  
  // Form State
  const [orderType, setOrderType] = useState<OrderType>(OrderType.CAKE);
  const [guestCount, setGuestCount] = useState<number>(0);
  const [weight, setWeight] = useState<number>(1);
  const [notes, setNotes] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [isDelivery, setIsDelivery] = useState(false);
  const [address, setAddress] = useState('');
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [userName, setUserName] = useState(user.name !== 'کاربر مهمان' ? user.name : '');
  
  // AI State
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const allOrders = getOrders();
    // Filter for this specific customer (using phone as ID for this demo if id is generated)
    setCustomerOrders(allOrders.filter(o => o.customerPhone === user.phone));
  }, [user.phone, activeTab]);

  const calculatePrice = () => {
    return weight * PER_KG_PRICE[orderType];
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiSuggestion = async () => {
    if (!notes) return;
    setLoadingAi(true);
    const suggestion = await suggestCakeIdeas(notes);
    setAiSuggestion(suggestion);
    setLoadingAi(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const now = new Date();
    // Simple Shamsi Converter Mock
    const shamsiDate = new Intl.DateTimeFormat('fa-IR').format(now);
    const shamsiTime = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false });

    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      customerId: user.id,
      customerName: userName,
      customerPhone: user.phone,
      type: orderType,
      guestCount,
      weight,
      unitPrice: PER_KG_PRICE[orderType],
      totalPrice: calculatePrice(),
      notes,
      sampleImageUrl: imageFile || undefined,
      deliveryDate,
      deliveryTime,
      createdAt: shamsiDate,
      createdTime: shamsiTime,
      isDelivery,
      deliveryAddress: isDelivery ? address : undefined,
      status: OrderStatus.PENDING,
    };

    saveOrder(newOrder);
    alert('سفارش شما با موفقیت ثبت شد!');
    setActiveTab('HISTORY');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm mb-6 p-4 flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('NEW_ORDER')}
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'NEW_ORDER' ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          ثبت سفارش جدید
        </button>
        <button
          onClick={() => setActiveTab('HISTORY')}
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'HISTORY' ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          تاریخچه سفارشات
        </button>
      </div>

      {activeTab === 'NEW_ORDER' ? (
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">ثبت سفارش کیک و شیرینی</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نوع سفارش</label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as OrderType)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
                >
                  <option value={OrderType.CAKE}>کیک (250,000 تومان/کیلو)</option>
                  <option value={OrderType.PASTRY}>شیرینی (180,000 تومان/کیلو)</option>
                  <option value={OrderType.MIXED}>کیک و شیرینی (220,000 تومان/کیلو)</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">تعداد مهمان</label>
                <input
                  type="number"
                  min="1"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseInt(e.target.value))}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">وزن (کیلوگرم)</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value))}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
                  required
                />
              </div>
              <div className="bg-gray-50 p-3 rounded-lg flex flex-col justify-center">
                <span className="text-sm text-gray-500">قیمت تقریبی</span>
                <span className="text-xl font-bold text-brand-600">{calculatePrice().toLocaleString()} تومان</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-gray-700">توضیحات / طرح درخواستی</label>
                <button 
                  type="button"
                  onClick={handleAiSuggestion}
                  className="text-xs flex items-center gap-1 text-brand-600 hover:text-brand-800"
                >
                  <Sparkles className="w-3 h-3" />
                  پیشنهاد هوشمند
                </button>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
                placeholder="مثلا: کیک تولد با تم آبی و سفید..."
              />
              {loadingAi && <p className="text-xs text-brand-500 mt-1 animate-pulse">درحال فکر کردن...</p>}
              {aiSuggestion && (
                <div className="mt-2 p-3 bg-brand-50 border border-brand-100 rounded-lg text-sm text-gray-700">
                  <strong>پیشنهاد هوشمند:</strong> {aiSuggestion}
                </div>
              )}
            </div>

            {orderType === OrderType.CAKE && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-brand-400 transition bg-gray-50">
                <input 
                  type="file" 
                  id="cake-upload" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleImageUpload}
                />
                <label htmlFor="cake-upload" className="cursor-pointer flex flex-col items-center">
                  {imageFile ? (
                    <img src={imageFile} alt="Preview" className="h-32 object-cover rounded mb-2" />
                  ) : (
                    <Upload className="w-10 h-10 text-gray-400 mb-2" />
                  )}
                  <span className="text-gray-600">{imageFile ? 'تغییر تصویر' : 'آپلود تصویر نمونه کیک'}</span>
                </label>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ تحویل (شمسی)</label>
                <input
                  type="text"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full p-3 border rounded-lg"
                  placeholder="1403/01/01"
                  dir="ltr"
                  required
                />
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ساعت تحویل</label>
                <input
                  type="time"
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-3">نحوه دریافت</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsDelivery(false)}
                  className={`flex-1 py-3 px-4 rounded-lg border flex items-center justify-center gap-2 transition ${!isDelivery ? 'bg-white border-brand-500 text-brand-600 ring-1 ring-brand-500' : 'border-gray-200 text-gray-500'}`}
                >
                  <Store className="w-5 h-5" />
                  تحویل حضوری
                </button>
                <button
                  type="button"
                  onClick={() => setIsDelivery(true)}
                  className={`flex-1 py-3 px-4 rounded-lg border flex items-center justify-center gap-2 transition ${isDelivery ? 'bg-white border-brand-500 text-brand-600 ring-1 ring-brand-500' : 'border-gray-200 text-gray-500'}`}
                >
                  <Truck className="w-5 h-5" />
                  ارسال با پیک
                </button>
              </div>
              {isDelivery && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">آدرس دقیق</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-3 border rounded-lg"
                    rows={2}
                    placeholder="تهران، ..."
                    required={isDelivery}
                  />
                  <p className="text-xs text-amber-600 mt-1">هزینه پیک پس از بررسی توسط مدیریت به فاکتور اضافه می‌شود.</p>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-4 rounded-xl shadow-lg transition text-lg"
            >
              ثبت نهایی سفارش
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {customerOrders.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-xl">
              <p className="text-gray-500">هنوز سفارشی ثبت نکرده‌اید.</p>
            </div>
          ) : (
            customerOrders.map((order) => (
              <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-lg text-gray-800">{order.type === 'CAKE' ? 'کیک' : 'شیرینی'}</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold
                      ${order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'PROCESSING' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'IN_PRODUCTION' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'READY' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                      {order.status === 'PENDING' && 'در انتظار بررسی'}
                      {order.status === 'PROCESSING' && 'تایید شده'}
                      {order.status === 'IN_PRODUCTION' && 'در حال تولید'}
                      {order.status === 'READY' && 'آماده تحویل'}
                      {order.status === 'COMPLETED' && 'تکمیل شده'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm">کد سفارش: {order.id}</p>
                  <p className="text-gray-600 text-sm">تاریخ تحویل: {order.deliveryDate} ساعت {order.deliveryTime}</p>
                  {order.deliveryFee && <p className="text-brand-600 text-sm font-bold mt-1">+ هزینه پیک: {order.deliveryFee.toLocaleString()} تومان</p>}
                </div>
                <div className="text-left md:text-left rtl:text-left">
                   <p className="text-xl font-bold text-gray-900">{(order.totalPrice + (order.deliveryFee || 0)).toLocaleString()} تومان</p>
                   <p className="text-gray-400 text-sm">{order.weight} کیلوگرم</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;