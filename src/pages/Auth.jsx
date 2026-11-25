import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import { Flame, ShieldCheck, UserCheck, Utensils, CreditCard, ChefHat, ArrowRight, Sparkles, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

export const Auth = () => {
  const navigate = useNavigate();
  const { switchRole, startFresh, resetDemoData, language, setLanguage, t } = useRestaurant();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [fullName, setFullName] = useState('');
  const [startAsCleanSlate, setStartAsCleanSlate] = useState(true);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error(language === 'uz' ? 'Email va parolni kiriting' : language === 'ru' ? 'Введите email и пароль' : 'Please enter email and password');
      return;
    }

    if (isRegister) {
      // New account registration
      if (startAsCleanSlate) {
        startFresh();
      }
      toast.success(
        language === 'uz'
          ? 'Yangi hisob yaratildi! Restoran 0 dan toza holatda tayyorlandi.'
          : language === 'ru'
          ? 'Новый аккаунт создан! Ресторан готов с 0 (чистый лист).'
          : 'Account created! Restaurant initialized fresh from 0.'
      );
    } else {
      toast.success(language === 'uz' ? 'Tizimga muvaffaqiyatli kirildi!' : language === 'ru' ? 'Успешный вход в систему!' : 'Signed in successfully!');
    }
    navigate('/');
  };

  const handleQuickLoginAs = (roleId) => {
    switchRole(roleId);
    navigate('/');
  };

  const handleStartCleanRestaurant = () => {
    startFresh();
    switchRole('owner');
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
                onClick={() => setLanguage(l.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  language === l.code ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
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
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight">
            RESTORA
          </h1>
          <p className="text-xs text-neutral-500">
            {language === 'uz' ? 'Professional Restoran Boshqaruv Tizimi' : language === 'ru' ? 'Профессиональная система управления рестораном' : 'Complete Restaurant Management System'}
          </p>
        </div>

        {/* Start 0 Fresh Button Banner */}
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-2 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-800">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>
              {language === 'uz' ? '0 dan yangi restoran ochish' : language === 'ru' ? 'Открыть новый ресторан с 0' : 'Start Fresh Restaurant from 0'}
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 leading-relaxed">
            {language === 'uz'
              ? 'Barcha stollar, menyu, qavatlar va hisobotlar butunlay toza holatda ochiladi. Hammasini o\'zingiz kiritasiz.'
              : language === 'ru'
              ? 'Все столы, залы, меню и склад будут полностью пустыми. Вы создаете все сами с чистого листа.'
              : 'Start completely from scratch: 0 tables, 0 floors, 0 dishes. Configure your real restaurant yourself.'}
          </p>
          <button
            onClick={handleStartCleanRestaurant}
            className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            {language === 'uz' ? '✨ 0 dan Toza Boshlash' : language === 'ru' ? '✨ Начать полностью с 0' : '✨ Start 100% Fresh from 0'}
          </button>
        </div>

        {/* Fast Role Sign-In (Demo) */}
        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 space-y-2.5">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block text-center">
            {language === 'uz' ? 'Namunaviy Rollar Bilan Kirish' : language === 'ru' ? 'Быстрый вход под ролью' : 'Quick Demo Role Login'}
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => handleQuickLoginAs('owner')}
              className="p-2.5 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <ShieldCheck className="w-4 h-4 text-red-600" />
              <span>{t('role_owner')}</span>
            </button>

            <button
              onClick={() => handleQuickLoginAs('admin')}
              className="p-2.5 bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>{t('role_admin')}</span>
            </button>

            <button
              onClick={() => handleQuickLoginAs('waiter')}
              className="p-2.5 bg-white hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <Utensils className="w-4 h-4 text-emerald-600" />
              <span>{t('role_waiter')}</span>
            </button>

            <button
              onClick={() => handleQuickLoginAs('cashier')}
              className="p-2.5 bg-white hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 border border-neutral-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <CreditCard className="w-4 h-4 text-amber-600" />
              <span>{t('role_cashier')}</span>
            </button>
          </div>

          <button
            onClick={() => handleQuickLoginAs('chef')}
            className="w-full p-2.5 bg-white hover:bg-neutral-100 hover:border-neutral-300 border border-neutral-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
          >
            <ChefHat className="w-4 h-4 text-neutral-800" />
            <span>{t('role_chef')} (KDS)</span>
          </button>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-neutral-200"></div>
          <span className="flex-shrink mx-4 text-neutral-400 text-[10px] uppercase font-bold">
            {language === 'uz' ? 'Yoki Email orqali' : language === 'ru' ? 'Или через Email' : 'Or via Email'}
          </span>
          <div className="flex-grow border-t border-neutral-200"></div>
        </div>

        {/* Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-3.5 text-xs">
          {isRegister && (
            <>
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  {language === 'uz' ? 'Restoran nomi:' : language === 'ru' ? 'Название ресторана:' : 'Restaurant Name:'}
                </label>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  placeholder="e.g. Rayhon Milliy Taomlar"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  {language === 'uz' ? 'F.I.Sh (Egasi):' : language === 'ru' ? 'Ф.И.О. владельца:' : 'Full Name (Owner):'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alisher Usmanov"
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
                  <strong>{language === 'uz' ? '0 dan toza boshlash' : language === 'ru' ? 'Начать с 0 (чистый лист)' : 'Start from 0 (Clean slate)'}</strong> — {language === 'uz' ? 'stollar, qavatlar va menyuni o\'zim noldan qo\'shaman.' : language === 'ru' ? 'столы, залы и меню добавлю сам с нуля.' : 'I will add tables, floors, and dishes myself from scratch.'}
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

          <div>
            <label className="block font-bold text-neutral-700 mb-1">
              {language === 'uz' ? 'Parol:' : language === 'ru' ? 'Пароль:' : 'Password:'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium focus:ring-2 focus:ring-red-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md shadow-red-500/20 transition-all flex items-center justify-center gap-2 text-xs"
          >
            <span>{isRegister ? (language === 'uz' ? 'Restoranni ro\'yxatdan o\'tkazish' : language === 'ru' ? 'Зарегистрировать ресторан' : 'Register Restaurant') : (language === 'uz' ? 'Kirish' : language === 'ru' ? 'Войти' : 'Sign In')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-neutral-500">
          {isRegister ? (
            <span>
              {language === 'uz' ? 'Akkauntingiz bormi? ' : language === 'ru' ? 'Уже есть аккаунт? ' : 'Already have an account? '}
            </span>
          ) : (
            <span>
              {language === 'uz' ? 'Yangi restoran ochyapsizmi? ' : language === 'ru' ? 'Открываете новый ресторан? ' : "Opening a new restaurant? "}
            </span>
          )}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="font-bold text-red-600 hover:underline"
          >
            {isRegister ? (language === 'uz' ? 'Kirish' : language === 'ru' ? 'Войти' : 'Sign In') : (language === 'uz' ? '0 dan ro\'yxatdan o\'tish' : language === 'ru' ? 'Регистрация с 0' : 'Register from 0')}
          </button>
        </div>
      </div>
    </div>
  );
};
