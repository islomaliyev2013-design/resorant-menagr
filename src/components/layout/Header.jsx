import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  Clock,
  AlertTriangle,
  RotateCcw,
  Store,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const Header = () => {
  const navigate = useNavigate();
  const {
    settings,
    lowStockAlerts,
    debts,
    resetDemoData,
    startFresh,
    isFreshMode,
    currentUser,
    language,
    setLanguage,
    logout,
    t,
  } = useRestaurant();

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const totalUnpaidDebts = debts.filter((d) => d.status !== 'paid').length;

  const languages = [
    { code: 'uz', label: 'UZ', flag: '🇺🇿', full: "O'zbekcha" },
    { code: 'ru', label: 'RU', flag: '🇷🇺', full: 'Русский' },
    { code: 'en', label: 'EN', flag: '🇬🇧', full: 'English' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header className="h-16 bg-white border-b border-[#E5E5E5] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {/* Left: Location & Restaurant info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-neutral-100/80 px-3 py-1.5 rounded-full border border-neutral-200/80">
          <Store className="w-3.5 h-3.5 text-red-600 shrink-0" />
          <span className="truncate max-w-[160px] sm:max-w-xs">{settings.name}</span>
          <span className="text-neutral-300">|</span>
          <span className="text-[11px] text-neutral-500 font-mono">{t('currency_som')}</span>
        </div>

        {/* Live Clock */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs text-neutral-500 font-mono bg-neutral-50 px-3 py-1.5 rounded-full border border-neutral-200">
          <Clock className="w-3.5 h-3.5 text-neutral-400" />
          <span>
            {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Right: Language, Mode Switcher, Alerts, User & Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language Switcher */}
        <div className="flex items-center bg-neutral-100 p-0.5 rounded-xl border border-neutral-200/80">
          {languages.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
                title={lang.full}
              >
                <span>{lang.flag}</span>
                <span className="hidden sm:inline">{lang.label}</span>
              </button>
            );
          })}
        </div>

        {/* Fresh 0-State vs Demo Mode Buttons */}
        {isFreshMode ? (
          <div className="flex items-center gap-1.5">
            <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              {t('fresh_badge_short')}
            </span>
            <button
              onClick={resetDemoData}
              className="flex items-center gap-1.5 text-xs text-neutral-600 hover:text-red-600 hover:bg-red-50 border border-neutral-200 hover:border-red-200 px-2.5 py-1.5 rounded-xl transition-colors font-medium"
              title={t('reset_demo')}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t('reset_demo')}</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                if (
                  confirm(
                    language === 'uz'
                      ? "Haqiqatan ham hamma narsani 0 dan toza boshlamoqchimisiz? Barcha namunaviy stollar, menyu va buyurtmalar o'chiriladi."
                      : language === 'ru'
                      ? 'Вы уверены, что хотите начать полностью с 0? Все демо-столы, меню и заказы будут очищены.'
                      : 'Are you sure you want to start completely from scratch? All demo data will be cleared.'
                  )
                ) {
                  startFresh();
                }
              }}
              className="flex items-center gap-1.5 text-xs text-neutral-800 hover:text-emerald-700 hover:bg-emerald-50 border border-neutral-200 hover:border-emerald-300 px-2.5 py-1.5 rounded-xl transition-all font-semibold"
              title={t('start_fresh')}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">{t('start_fresh')}</span>
            </button>
            <button
              onClick={resetDemoData}
              className="hidden lg:flex items-center gap-1 text-xs text-neutral-500 hover:text-red-600 hover:bg-red-50 border border-neutral-200 px-2 py-1.5 rounded-xl transition-colors"
              title={t('reset_demo')}
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Low Stock Notification Pill */}
        {lowStockAlerts.length > 0 && (
          <Link
            to="/inventory"
            className="hidden sm:flex items-center gap-1.5 text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1.5 rounded-full hover:bg-amber-100 transition-colors"
            title={`${lowStockAlerts.length} ${t('low_stock_alert')}`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="font-semibold">
              {lowStockAlerts.length} {t('low_stock_alert')}
            </span>
          </Link>
        )}

        {/* Debt Notification Pill */}
        {totalUnpaidDebts > 0 && (
          <Link
            to="/debts"
            className="hidden md:flex items-center gap-1.5 text-xs bg-red-50 text-red-700 border border-red-200 px-2.5 py-1.5 rounded-full hover:bg-red-100 transition-colors"
            title={`${totalUnpaidDebts} ${t('debts_badge')}`}
          >
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
            <span className="font-semibold">
              {totalUnpaidDebts} {t('debts_badge')}
            </span>
          </Link>
        )}

        {/* User Card + Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-neutral-200">
          <div className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center font-bold text-red-600 text-sm overflow-hidden shrink-0">
            {currentUser.avatar ? (
              <img src={currentUser.avatar} alt={currentUser.full_name} className="w-full h-full object-cover" />
            ) : (
              currentUser.full_name?.charAt(0) || 'U'
            )}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-neutral-900 leading-tight truncate max-w-[120px]">
              {currentUser.full_name}
            </div>
            <div className="text-[11px] text-neutral-500 font-medium">
              {t(`role_${currentUser.position}`) || currentUser.role_label || currentUser.position}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            title={t('auth_logout')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
