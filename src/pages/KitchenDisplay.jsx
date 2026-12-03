import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatTime } from '../utils/formatters';
import {
  ChefHat,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Volume2,
  RefreshCw,
  Bell,
  Utensils,
  Maximize2,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const KitchenDisplay = () => {
  const { orders, updateOrderStatus, updateOrderItemStatus, t, language } = useRestaurant();
  const [filterStatus, setFilterStatus] = useState('all'); // all, new, preparing, ready
  const [now, setNow] = useState(Date.now());

  // Live timer tick every 10 seconds to update ticket elapsed times
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);

  // Filter relevant kitchen orders (exclude completed and cancelled)
  const kitchenOrders = orders.filter((o) => {
    const isKitchenActive = ['new', 'confirmed', 'preparing', 'ready'].includes(o.status);
    if (!isKitchenActive) return false;
    if (filterStatus === 'all') return true;
    return o.status === filterStatus;
  });

  // Calculate elapsed minutes
  const getElapsedMinutes = (createdAt) => {
    const diff = now - new Date(createdAt).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60)));
  };

  const playNotificationChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
      toast.success(t('kds_ring_chime'), { icon: '🔔' });
    } catch (e) {
      toast(t('kds_ring_chime'), { icon: '🔔' });
    }
  };

  const counts = {
    all: orders.filter((o) => ['new', 'confirmed', 'preparing', 'ready'].includes(o.status)).length,
    new: orders.filter((o) => ['new', 'confirmed'].includes(o.status)).length,
    preparing: orders.filter((o) => o.status === 'preparing').length,
    ready: orders.filter((o) => o.status === 'ready').length,
  };

  return (
    <div className="space-y-5">
      {/* KDS Header Banner */}
      <div className="bg-neutral-900 text-white p-5 rounded-2xl border border-neutral-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-md shadow-red-500/30">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight">{t('kds_title')}</h2>
              <span className="px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-[10px] font-mono font-bold uppercase animate-pulse">
                {t('live_badge')}
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              {t('kds_subtitle')}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={playNotificationChime}
            className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-bold transition-all border border-neutral-700"
            title={t('kds_ring_chime')}
          >
            <Bell className="w-4 h-4 text-amber-400" />
            {t('kds_ring_chime')}
          </button>
        </div>
      </div>

      {/* Filter Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-neutral-200 shadow-sm text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              filterStatus === 'all'
                ? 'bg-neutral-900 text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {t('kds_all_active')} ({counts.all})
          </button>
          <button
            onClick={() => setFilterStatus('new')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              filterStatus === 'new'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            {t('kds_new_tickets')} ({counts.new})
          </button>
          <button
            onClick={() => setFilterStatus('preparing')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              filterStatus === 'preparing'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            {t('kds_preparing')} ({counts.preparing})
          </button>
          <button
            onClick={() => setFilterStatus('ready')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              filterStatus === 'ready'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            {t('kds_ready')} ({counts.ready})
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-neutral-500 font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span> {t('kds_delayed')} (&gt;15 {t('minutes_unit')})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> {t('kds_preparing')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> {t('kds_ready')}
          </span>
        </div>
      </div>

      {/* Orders Ticket Grid */}
      {kitchenOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-neutral-400 space-y-2">
          <ChefHat className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
          <h3 className="text-base font-bold text-neutral-700">{t('kds_clean_clear')}</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            {t('kds_clean_desc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {kitchenOrders.map((order) => {
            const elapsed = getElapsedMinutes(order.created_at);
            const isDelayed = elapsed >= 15;
            const isNew = order.status === 'new' || order.status === 'confirmed';
            const isPreparing = order.status === 'preparing';
            const isReady = order.status === 'ready';

            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl border-2 flex flex-col justify-between overflow-hidden shadow-sm transition-all ${
                  isDelayed
                    ? 'border-red-500 ring-4 ring-red-100 shadow-md'
                    : isPreparing
                    ? 'border-amber-300'
                    : isReady
                    ? 'border-emerald-400'
                    : 'border-neutral-200'
                }`}
              >
                {/* Ticket Header */}
                <div
                  className={`p-3.5 border-b flex items-center justify-between text-xs font-bold ${
                    isDelayed
                      ? 'bg-red-500 text-white'
                      : isPreparing
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : isReady
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-800 border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm tracking-wide">#{order.order_number}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        isDelayed
                          ? 'bg-white text-red-600'
                          : 'bg-black/10 text-neutral-800'
                      }`}
                    >
                      {order.table_number}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 font-mono text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{elapsed} {t('kds_ago')}</span>
                    {isDelayed && (
                      <span className="ml-1 px-1.5 py-0.2 bg-white text-red-600 rounded text-[9px] font-black uppercase animate-pulse">
                        {t('kds_delayed')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Ticket Meta Subheader */}
                <div className="px-3.5 py-2 bg-neutral-50/80 border-b border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                  <span>{language === 'uz' ? 'Qavat:' : language === 'ru' ? 'Этаж:' : 'Floor:'} <strong className="text-neutral-800">{order.floor_name}</strong></span>
                  <span>{t('role_waiter')}: <strong className="text-neutral-800">{order.waiter_name || t('none')}</strong></span>
                </div>

                {/* Items Checklist */}
                <div className="p-3.5 flex-1 divide-y divide-neutral-100 space-y-2 text-xs">
                  {order.items.map((item) => {
                    const isItemDone = item.status === 'ready' || item.status === 'served';
                    return (
                      <div key={item.id} className="pt-2 first:pt-0">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={isItemDone}
                              onChange={(e) => {
                                const nextStatus = e.target.checked ? 'ready' : 'preparing';
                                updateOrderItemStatus(order.id, item.id, nextStatus);
                              }}
                              className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                            />
                            <div>
                              <div className={`font-bold ${isItemDone ? 'line-through text-neutral-400' : 'text-neutral-900'}`}>
                                <span className="text-red-600 font-extrabold mr-1.5">{item.quantity}x</span>
                                {item.item_name}
                              </div>
                              {item.special_instructions && (
                                <p className="text-[11px] text-red-600 font-medium bg-red-50/80 px-2 py-0.5 rounded mt-0.5 inline-block">
                                  ⚠️ {item.special_instructions}
                                </p>
                              )}
                            </div>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Ticket Footer Lifecycle Buttons */}
                <div className="p-3 border-t border-neutral-100 bg-neutral-50 flex items-center gap-2">
                  {isNew && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      className="flex-1 py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      {t('kds_start_cooking')}
                    </button>
                  )}

                  {isPreparing && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                      className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('kds_mark_ready')}
                    </button>
                  )}

                  {isReady && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'served')}
                      className="flex-1 py-2 px-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Utensils className="w-3.5 h-3.5 text-neutral-300" />
                      {t('kds_mark_served')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
