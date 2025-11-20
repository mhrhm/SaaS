import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import Auth from './components/Auth';
import CustomerDashboard from './components/CustomerDashboard';
import StaffDashboard from './components/StaffDashboard';
import { LogOut, LayoutDashboard } from 'lucide-react';

function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('parastoo_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('parastoo_current_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('parastoo_current_user');
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-100 p-2 rounded-full">
              <LayoutDashboard className="w-6 h-6 text-brand-600" />
            </div>
            <h1 className="font-bold text-xl text-brand-900 hidden sm:block">
              قنادی پرستو
              {user.role === UserRole.PLATFORM_ADMIN && <span className="text-xs bg-gray-800 text-white px-2 py-0.5 rounded mr-2">ادمین کل</span>}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-left hidden sm:block">
              <p className="text-sm font-bold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.phone}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition text-gray-600"
              title="خروج"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {user.role === UserRole.CUSTOMER ? (
          <CustomerDashboard user={user} />
        ) : (
          <StaffDashboard user={user} />
        )}
      </main>
    </div>
  );
}

export default App;