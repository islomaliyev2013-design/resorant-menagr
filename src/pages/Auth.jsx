import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import {
  Flame,
  ShieldCheck,
  UserCheck,
  Utensils,
  CreditCard,
  ChefHat,
  ArrowRight,
  Sparkles,
  Globe,
  KeyRound,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Auth = () => {
  const navigate = useNavigate();
  const {
    loginAccount,
    registerAccount,
    resetAccountPassword,
    loginDemoRole,
    startFresh,
    language,
    setLanguage,
    t,
  } = useRestaurant();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [fullName, setFullName] = useState('');
  const [startAsCleanSlate, setStartAsCleanSlate] = useState(true);

  const handleAuthSubmit = (e) => {
    e.preventDefault();

    if (mode === 'forgot') {
      if (!email.trim() || !newPassword.trim()) {
        toast.error(t('auth_fill_required'));
        return;
      }
      if (resetAccountPassword({ email, newPassword })) {
        setPassword('');
        setNewPassword('');
        setMode('login');
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      toast.error(t('auth_fill_required'));
      return;
    }

    if (mode === 'register') {
      if (!restaurantName.trim() || !fullName.trim()) {
        toast.error(t('auth_fill_required'));
        return;
      }
      const ok = registerAccount({
        email,
        password,
        fullName,
        restaurantName,
        cleanSlate: startAsCleanSlate,
      });
      if (ok) navigate('/');
    } else {
      const ok = loginAccount({ email, password });
      if (ok) navigate('/');
    }
  };

  const handleQuickLoginAs = (roleId) => {
    loginDemoRole(roleId);
    navigate('/');
  };

  const handleStartCleanRestaurant = () => {
    startFresh();
    navigate('/');
  };

  const languages = [
    { code: 'uz', flag: '🇺🇿', label: 'UZ' },
    { code: 'ru', flag: '🇷🇺', label: 'RU' },
    { code: 'en', flag: '🇬🇧', label: 'EN' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F8] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200/80 shadow-xl overflow-hidden p-8 space-y-6">
        {/* Language Pill Selector */}
        <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            <Globe className="w-3.5 h-3.5" />
            <span>{language === 'uz' ? 'Til:' : language === 'ru' ? 'Язык:' : 'Language:'}</span>
          </div>
          <div className="flex items-center bg-neutral-100 p-0.5 rounded-xl border border-neutral-200">
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  language === l.code
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-red-500/25">
            <Flame className="w-8 h-8 text-white fill-white" />
          </div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight">RESTORA</h1>
          <p className="text-xs text-neutral-500">
            {language === 'uz'
              ? 'Professional Restoran Boshqaruv Tizimi'
              : language === 'ru'
              ? 'Профессиональная система управления рестораном'
              : 'Complete Restaurant Management System'}
          </p>
        </div>

        {/* Start 0 Fresh Button Banner */}
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-2 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-800">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>
              {language === 'uz'
                ? '0 dan yangi restoran ochish'
                : language === 'ru'
                ? 'Открыть новый ресторан с 0'
                : 'Start Fresh Restaurant from 0'}
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 leading-relaxed">
            {language === 'uz'
              ? "Barcha stollar, menyu, qavatlar va hisobotlar butunlay toza holatda ochiladi. Hammasini o'zingiz kiritasiz."
              : language === 'ru'
              ? 'Все столы, залы, меню и склад будут полностью пустыми. Вы создаете все сами с чистого листа.'
              : 'Start completely from scratch: 0 tables, 0 floors, 0 dishes. Configure your real restaurant yourself.'}
          </p>
          <button
            type="button"
            onClick={handleStartCleanRestaurant}
            className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            {language === 'uz'
              ? '✨ 0 dan Toza Boshlash'
              : language === 'ru'
              ? '✨ Начать полностью с 0'
              : '✨ Start 100% Fresh from 0'}
          </button>
        </div>

        {/* Mode Tabs: Sign In / Register */}
        {mode !== 'forgot' && (
          <div className="flex bg-neutral-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-lg font-bold transition-all ${
                mode === 'login' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {t('auth_sign_in')}
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-lg font-bold transition-all ${
                mode === 'register' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {t('auth_register')}
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-3.5 text-xs">
          {mode === 'forgot' && (
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                <KeyRound className="w-4 h-4 text-red-600" />
                <span>{t('auth_forgot_password')}</span>
              </div>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-red-600 font-bold hover:underline"
              >
                {t('auth_back_to_login')}
              </button>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  {t('set_rest_name')}
                </label>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  placeholder={
                    language === 'uz'
                      ? 'Masalan: Rayhon Milliy Taomlar'
                      : language === 'ru'
                      ? 'Например: Ресторан Восток'
                      : 'e.g. Grand Bistro'
                  }
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  {t('emp_fullname')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={
                    language === 'uz'
                      ? 'Alisher Usmanov'
                      : language === 'ru'
                      ? 'Алишер Усманов'
                      : 'Alisher Usmanov'
                  }
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-start gap-2">
                <input
                  type="checkbox"
                  id="cleanSlateCheck"
                  checked={startAsCleanSlate}
                  onChange={(e) => setStartAsCleanSlate(e.target.checked)}
                  className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                />
                <label htmlFor="cleanSlateCheck" className="text-[11px] text-neutral-700 cursor-pointer">
                  <strong>
                    {language === 'uz'
                      ? '0 dan toza boshlash'
                      : language === 'ru'
                      ? 'Начать с 0 (чистый лист)'
                      : 'Start from 0 (Clean slate)'}
                  </strong>{' '}
                  —{' '}
                  {language === 'uz'
                    ? "stollar, qavatlar va menyuni o'zim noldan qo'shaman."
                    : language === 'ru'
                    ? 'столы, залы и меню добавлю сам с нуля.'
                    : 'I will add tables, floors, and dishes myself from scratch.'}
                </label>
              </div>
            </>
          )}

          <div>
            <label className="block font-bold text-neutral-700 mb-1">Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@restora.uz"
              className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
              required
            />
          </div>

          {mode === 'forgot' ? (
            <div>
              <label className="block font-bold text-neutral-700 mb-1">{t('auth_new_password')}</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block font-bold text-neutral-700">
                  {language === 'uz' ? 'Parol:' : language === 'ru' ? 'Пароль:' : 'Password:'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[11px] text-red-600 hover:underline font-semibold"
                  >
                    {t('auth_forgot_link')}
                  </button>
                )}
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md shadow-red-500/20 transition-all flex items-center justify-center gap-2 text-xs"
          >
            <span>
              {mode === 'forgot'
                ? t('auth_reset_password_btn')
                : mode === 'register'
                ? t('auth_register')
                : t('auth_sign_in')}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-neutral-200"></div>
          <span className="flex-shrink mx-4 text-neutral-400 text-[10px] uppercase font-bold">
            {language === 'uz' ? 'Yoki Demo Rejim' : language === 'ru' ? 'Или Демо Режим' : 'Or Quick Demo'}
          </span>
          <div className="flex-grow border-t border-neutral-200"></div>
        </div>

        {/* Fast Role Sign-In (Demo) */}
        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 space-y-2.5">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block text-center">
            {language === 'uz'
              ? 'Namunaviy Rollar Bilan Kirish'
              : language === 'ru'
              ? 'Быстрый вход под демо-ролью'
              : 'Quick Demo Role Login'}
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLoginAs('owner')}
              className="p-2.5 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <ShieldCheck className="w-4 h-4 text-red-600" />
              <span>{t('role_owner')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLoginAs('admin')}
              className="p-2.5 bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>{t('role_admin')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLoginAs('waiter')}
              className="p-2.5 bg-white hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <Utensils className="w-4 h-4 text-emerald-600" />
              <span>{t('role_waiter')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLoginAs('cashier')}
              className="p-2.5 bg-white hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <CreditCard className="w-4 h-4 text-amber-600" />
              <span>{t('role_cashier')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleQuickLoginAs('chef')}
            className="w-full p-2.5 bg-white hover:bg-neutral-100 hover:border-neutral-300 border border-neutral-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
          >
            <ChefHat className="w-4 h-4 text-neutral-800" />
            <span>{t('role_chef')} (KDS)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
