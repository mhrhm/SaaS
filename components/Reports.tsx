import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Order, OrderStatus } from '../types';
import { generateSalesReport } from '../services/geminiService';
import { FileText, Loader2 } from 'lucide-react';

interface Props {
  orders: Order[];
}

const Reports: React.FC<Props> = ({ orders }) => {
  const [period, setPeriod] = useState<'DAILY' | 'WEEKLY'>('DAILY');
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Simple data aggregation
  const chartData = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === OrderStatus.COMPLETED);
    
    type SalesData = { date: string; sales: number; count: number };

    // Group by Date for chart
    const grouped = completedOrders.reduce<Record<string, SalesData>>((acc, curr) => {
      const date = curr.createdAt;
      if (!acc[date]) {
        acc[date] = { date, sales: 0, count: 0 };
      }
      acc[date].sales += curr.totalPrice;
      acc[date].count += 1;
      return acc;
    }, {});

    return Object.values(grouped).sort((a: SalesData, b: SalesData) => a.date.localeCompare(b.date));
  }, [orders]);

  const handleGenerateAIReport = async () => {
    setLoading(true);
    setAiReport(null);
    const completedOrders = orders.filter(o => o.status === OrderStatus.COMPLETED);
    const report = await generateSalesReport(completedOrders, period);
    setAiReport(report);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-800">گزارش فروش</h3>
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setPeriod('DAILY')}
            className={`px-3 py-1 rounded-md text-sm ${period === 'DAILY' ? 'bg-white shadow text-brand-600' : 'text-gray-500'}`}
          >
            روزانه
          </button>
          <button
             onClick={() => setPeriod('WEEKLY')}
             className={`px-3 py-1 rounded-md text-sm ${period === 'WEEKLY' ? 'bg-white shadow text-brand-600' : 'text-gray-500'}`}
          >
            هفتگی
          </button>
        </div>
      </div>

      <div className="h-64 w-full bg-white p-4 rounded-xl border border-gray-100">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
            <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(value) => `${value / 1000}k`} />
            <Tooltip 
              formatter={(value: number) => [`${value.toLocaleString()} تومان`, 'فروش']}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            />
            <Legend />
            <Bar dataKey="sales" name="فروش (تومان)" fill="#ec4899" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gradient-to-r from-brand-50 to-purple-50 rounded-xl p-6 border border-brand-100">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h4 className="font-bold text-brand-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              تحلیل هوشمند کسب و کار
            </h4>
            <p className="text-sm text-brand-700 mt-1">ایجاد گزارش تحلیلی با استفاده از هوش مصنوعی Gemini</p>
          </div>
          <button
            onClick={handleGenerateAIReport}
            disabled={loading}
            className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'در حال تحلیل...' : 'تولید گزارش'}
          </button>
        </div>
        
        {aiReport && (
          <div className="bg-white/80 backdrop-blur rounded-lg p-4 text-gray-800 text-sm leading-loose whitespace-pre-wrap shadow-sm">
            {aiReport}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;