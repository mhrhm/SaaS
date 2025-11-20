import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { getUser } from '../services/storageService';
import { Smartphone, KeyRound, LogIn } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      alert('لطفا شماره موبایل صحیح وارد کنید');
      return;
    }
    setLoading(true);
    // Simulate SMS delay
    setTimeout(() => {
      setStep('OTP');
      setLoading(false);
      alert('کد تایید شما: 1234');
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '1234') {
      const user = getUser(phone);
      if (user) {
        onLogin(user);
      }
    } else {
      alert('کد تایید اشتباه است');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border-t-4 border-brand-500">
        <div className="text-center mb-8">
          <div className="bg-brand-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
             <span className="text-3xl">🎂</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">قنادی پرستو</h1>
          <p className="text-gray-500 mt-2">ورود به سامانه سفارش‌دهی</p>
        </div>

        {step === 'PHONE' ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">شماره موبایل</label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  placeholder="0912..."
                  dir="ltr"
                  required
                />
                <Smartphone className="w-5 h-5 text-gray-400 absolute right-3 top-3.5" />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {loading ? 'در حال ارسال...' : 'دریافت کد تایید'}
              <LogIn className="w-5 h-5" />
            </button>
            
            <div className="mt-4 text-xs text-gray-400 text-center border-t pt-4">
              <p>شماره‌های تست نقش‌ها:</p>
              <p>مدیر فروش: 09120000001</p>
              <p>تولید: 09120000002</p>
              <p>صندوق: 09120000003</p>
              <p>ادمین کل: 09120000004</p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">کد تایید (1234)</label>
              <div className="relative">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition tracking-widest text-center text-xl"
                  placeholder="- - - -"
                  dir="ltr"
                  maxLength={4}
                  required
                />
                <KeyRound className="w-5 h-5 text-gray-400 absolute right-3 top-3.5" />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-lg transition"
            >
              ورود به سیستم
            </button>
            <button
              type="button"
              onClick={() => setStep('PHONE')}
              className="w-full text-brand-600 font-medium py-2 text-sm hover:text-brand-800"
            >
              تغییر شماره
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Auth;