import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  Settings as SettingsIcon,
  Store,
  DollarSign,
  Smartphone,
  Receipt,
  Database,
  CheckCircle2,
  Save,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Settings = () => {
  const { settings, updateSettings, resetDemoData, startFresh, isFreshMode, t, language } = useRestaurant();

  const [name, setName] = useState(settings.name);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);
  const [taxNumber, setTaxNumber] = useState(settings.taxNumber || '309482711');
  const [taxRate, setTaxRate] = useState(settings.taxRate.toString());
  const [serviceRate, setServiceRate] = useState(settings.serviceChargeRate.toString());
  const [clickServiceId, setClickServiceId] = useState(settings.clickServiceId || 'demo_service_38491');
  const [clickMerchantId, setClickMerchantId] = useState(settings.clickMerchantId || 'demo_merchant_98214');
  const [clickSecretKey, setClickSecretKey] = useState(settings.clickSecretKey || 'demo_secret_key');
  const [receiptHeader, setReceiptHeader] = useState(settings.receiptHeader || '');
  const [receiptFooter, setReceiptFooter] = useState(settings.receiptFooter || '');

  // Keep local form synchronized if startFresh or resetDemoData changes settings
  useEffect(() => {
    setName(settings.name || '');
    setAddress(settings.address || '');
    setPhone(settings.phone || '');
    setTaxNumber(settings.taxNumber || '309482711');
    setTaxRate((settings.taxRate ?? 12).toString());
    setServiceRate((settings.serviceChargeRate ?? 10).toString());
    setClickServiceId(settings.clickServiceId || '');
    setClickMerchantId(settings.clickMerchantId || '');
    setClickSecretKey(settings.clickSecretKey || '');
    setReceiptHeader(settings.receiptHeader || '');
    setReceiptFooter(settings.receiptFooter || '');
  }, [settings]);

  // Supabase Custom Config
  const [supabaseUrl, setSupabaseUrl] = useState(
    localStorage.getItem('restora_supabase_url') || import.meta.env.VITE_SUPABASE_URL || ''
  );
  const [supabaseKey, setSupabaseKey] = useState(
    localStorage.getItem('restora_supabase_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || ''
  );

  const handleSaveGeneral = (e) => {
    e.preventDefault();
    updateSettings({
      name,
      address,
      phone,
      taxNumber,
      taxRate: Number(taxRate),
      serviceChargeRate: Number(serviceRate),
      clickServiceId,
      clickMerchantId,
      clickSecretKey,
      receiptHeader,
      receiptFooter,
    });
  };

  const handleSaveSupabase = (e) => {
    e.preventDefault();
    localStorage.setItem('restora_supabase_url', supabaseUrl.trim());
    localStorage.setItem('restora_supabase_key', supabaseKey.trim());
    toast.success(
      language === 'uz'
        ? 'Supabase sozlamalari saqlandi! Sahifa yangilanmoqda...'
        : language === 'ru'
        ? 'Настройки Supabase сохранены! Обновление страницы...'
        : 'Supabase configuration saved! Refreshing database client...'
    );
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const handleConfirmStartFresh = () => {
    const confirmMsg =
      language === 'uz'
        ? 'Haqiqatan ham hamma narsani 0 dan toza boshlamoqchimisiz? Barcha stollar, menyu va buyurtmalar o\'chiriladi.'
        : language === 'ru'
        ? 'Вы уверены, что хотите начать полностью с 0? Все столы, меню и заказы будут очищены.'
        : 'Are you sure you want to start completely from 0? All demo tables, menu items, and orders will be cleared.';
    if (confirm(confirmMsg)) {
      startFresh();
    }
  };

  const isConfigured = isSupabaseConfigured();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_settings')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">
              {isFreshMode ? t('fresh_mode_active') : t('demo_mode_active')}
            </span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('set_title')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('set_subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleConfirmStartFresh}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Sparkles className="w-4 h-4" />
            {t('start_fresh')}
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            className="flex items-center gap-2 px-4 py-2.5 bg-neutral-100 hover:bg-red-50 hover:text-red-600 text-neutral-700 rounded-xl text-xs font-bold border border-neutral-200 hover:border-red-200 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            {t('reset_demo')}
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveGeneral} className="space-y-6">
        {/* Restaurant Identity */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-3">
            <Store className="w-4 h-4 text-red-600" />
            {t('set_brand')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_rest_name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_tax_inn')}</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono font-bold text-neutral-900 focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_address')}</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_phone')}</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
          </div>
        </div>

        {/* Taxes & Rates */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-3">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            {t('set_vat_rate').replace(' (%):', '')} & {t('set_service_rate').replace(' (%):', '')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('currency_som')}:</label>
              <input
                type="text"
                value={t('currency_som')}
                disabled
                className="w-full px-3 py-2 bg-neutral-100 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_vat_rate')}</label>
              <input
                type="number"
                step="0.5"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_service_rate')}</label>
              <input
                type="number"
                step="0.5"
                value={serviceRate}
                onChange={(e) => setServiceRate(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
          </div>
        </div>

        {/* Click Integration Settings */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-neutral-900">
              <Smartphone className="w-4 h-4 text-blue-600" />
              {t('set_click_credentials')}
            </div>
            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full border border-blue-200 uppercase">
              CLICK EVOLUTION READY
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_service_id')}</label>
              <input
                type="text"
                value={clickServiceId}
                onChange={(e) => setClickServiceId(e.target.value)}
                placeholder="e.g. 38491"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_merchant_id')}</label>
              <input
                type="text"
                value={clickMerchantId}
                onChange={(e) => setClickMerchantId(e.target.value)}
                placeholder="e.g. 98214"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_secret_key')}</label>
              <input
                type="password"
                value={clickSecretKey}
                onChange={(e) => setClickSecretKey(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Receipt Headers / Footers */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-3">
            <Receipt className="w-4 h-4 text-neutral-700" />
            {t('set_receipt_template')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_receipt_header')}</label>
              <textarea
                value={receiptHeader}
                onChange={(e) => setReceiptHeader(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('set_receipt_footer')}</label>
              <textarea
                value={receiptFooter}
                onChange={(e) => setReceiptFooter(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all"
          >
            <Save className="w-4 h-4" />
            {t('set_save_btn')}
          </button>
        </div>
      </form>

      {/* Supabase Cloud Connection Box */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-neutral-900">
            <Database className="w-4 h-4 text-emerald-600" />
            {t('set_supabase_cloud')}
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
              isConfigured
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {isConfigured
              ? t('online')
              : language === 'uz'
              ? 'Lokal saqlash rejimi'
              : language === 'ru'
              ? 'Локальное хранилище'
              : 'Local High-Speed Persistence'}
          </span>
        </div>

        <p className="text-xs text-neutral-500">
          {language === 'uz'
            ? "RESTORA barcha o'zgarishlarni tezkor lokal xotirada saqlaydi. Jonli Supabase bazasiga ulash uchun quyidagi maydonlarni to'ldiring ("
            : language === 'ru'
            ? 'RESTORA автоматически сохраняет изменения в локальном хранилище. Для подключения живой базы Supabase введите ваши ключи ниже ('
            : 'RESTORA automatically persists all changes locally with ultra-fast responsiveness. To link your live Supabase database, paste your credentials below ('}
          <code className="bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-800">supabase_schema.sql</code>
          {').'}
        </p>

        <form onSubmit={handleSaveSupabase} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">Supabase Project URL:</label>
              <input
                type="url"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono text-neutral-900 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">Supabase Anon Public API Key:</label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono text-neutral-900 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              {t('save')} (Supabase)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
