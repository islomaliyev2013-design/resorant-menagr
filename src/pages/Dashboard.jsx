import React, { useMemo } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, getStatusBadgeStyle } from '../utils/formatters';
import {
  DollarSign,
  TrendingUp,
  ShoppingBag,
  Grid,
  BookOpen,
  ArrowUpRight,
  UtensilsCrossed,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const { stats, orders, payments, expenses, lowStockAlerts, menuItems, debts, t, language, isFreshMode } = useRestaurant();

  // Localized 7-day Revenue & Expenses Trend computed from real records
  const revenueChartData = useMemo(() => {
    const dayLabelsUz = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
    const dayLabelsRu = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const dayLabelsEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const labels = language === 'ru' ? dayLabelsRu : language === 'en' ? dayLabelsEn : dayLabelsUz;
    const todayWord = language === 'ru' ? 'Сегодня' : language === 'en' ? 'Today' : 'Bugun';

    const demoHistory = [
      { rev: 4200000, exp: 1800000 },
      { rev: 5100000, exp: 2200000 },
      { rev: 4850000, exp: 1500000 },
      { rev: 6300000, exp: 3100000 },
      { rev: 8900000, exp: 4200000 },
      { rev: 11200000, exp: 5400000 },
      { rev: 4650000, exp: 1950000 },
    ];

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const isoPrefix = d.toISOString().split('T')[0];

      const realRev = payments
        .filter((p) => p.created_at?.startsWith(isoPrefix))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      const realExp = expenses
        .filter((e) => (e.expense_date || e.created_at || '').startsWith(isoPrefix))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);

      const idx = 6 - i;
      days.push({
        day: i === 0 ? todayWord : labels[d.getDay()],
        revenue: isFreshMode ? realRev : realRev || demoHistory[idx].rev,
        expenses: isFreshMode ? realExp : realExp || demoHistory[idx].exp,
      });
    }
    return days;
  }, [payments, expenses, isFreshMode, language]);

  // Real Payment Methods Data
  const paymentMethodData = [
    { name: t('pay_method_cash'), value: stats.paymentMethods.cash || 0, color: '#16A34A' },
    { name: t('pay_method_click'), value: stats.paymentMethods.click || 0, color: '#0284C7' },
    { name: t('pay_method_card'), value: stats.paymentMethods.card || 0, color: '#9333EA' },
  ];
  const hasAnyPaymentValues = paymentMethodData.some((m) => m.value > 0);

  // Top Popular Dishes computed directly from real orders
  const topDishes = useMemo(() => {
    const counts = {};
    const rev = {};
    orders.forEach((ord) => {
      if (ord.status === 'cancelled') return;
      (ord.items || []).forEach((it) => {
        const key = it.menu_item_id || it.item_name;
        counts[key] = (counts[key] || 0) + Number(it.quantity || 1);
        rev[key] = (rev[key] || 0) + Number(it.total_price || it.unit_price * it.quantity || 0);
      });
    });

    return menuItems
      .map((dish) => ({
        id: dish.id,
        name: dish.name,
        orders: counts[dish.id] || 0,
        revenue: rev[dish.id] || 0,
        image: dish.image_url,
      }))
      .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)
      .slice(0, 5);
  }, [menuItems, orders]);

  const totalTables = stats.activeTables + stats.availableTables + stats.reservedTables;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('dash_command_center')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('dash_uzbekistan_pos')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">{t('dash_title')}</h2>
          <p className="text-xs text-neutral-500 mt-0.5">{t('dash_subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/pos"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            {t('dash_open_pos')}
          </Link>
          <Link
            to="/tables"
            className="flex items-center gap-2 px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Grid className="w-4 h-4" />
            {t('dash_floor_plan')}
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue Today */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm relative overflow-hidden group hover:border-red-200 transition-all">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('dash_revenue_today')}</span>
            <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-neutral-900">{formatUZS(stats.totalRevenueToday)}</div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{t('dash_revenue_desc')}</span>
            </div>
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm relative overflow-hidden group hover:border-emerald-200 transition-all">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('dash_net_profit')}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className={`text-2xl font-black ${stats.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatUZS(stats.netProfit)}
            </div>
            <div className="text-xs text-neutral-400 mt-1">{t('dash_profit_desc')}</div>
          </div>
        </div>

        {/* Outstanding Debts */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm relative overflow-hidden group hover:border-red-200 transition-all">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('dash_customer_debts')}</span>
            <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-red-600">{formatUZS(stats.outstandingCustomerDebts)}</div>
            <Link
              to="/debts"
              className="text-xs text-neutral-500 hover:text-red-600 font-medium flex items-center gap-1 mt-1"
            >
              <span>
                {debts.filter((d) => d.status !== 'paid').length} {t('dash_open_records')}
              </span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Table Occupancy */}
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm relative overflow-hidden group hover:border-neutral-300 transition-all">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('dash_occupancy')}</span>
            <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center">
              <Grid className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-neutral-900">
              {stats.activeTables}{' '}
              <span className="text-sm font-medium text-neutral-400">
                / {totalTables} {t('tables_count_word')}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium mt-1">
              <span className="text-emerald-600">
                {stats.availableTables} {t('dash_free')}
              </span>
              <span className="text-neutral-300">•</span>
              <span className="text-blue-600">
                {stats.reservedTables} {t('dash_reserved')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-neutral-200 text-center">
        <div className="p-2 border-r border-neutral-100">
          <div className="text-[11px] text-neutral-500 font-medium uppercase">{t('dash_total_orders')}</div>
          <div className="text-lg font-bold text-neutral-900 mt-0.5">{stats.totalOrdersCount}</div>
        </div>
        <div className="p-2 border-r border-neutral-100">
          <div className="text-[11px] text-neutral-500 font-medium uppercase">{t('dash_avg_order')}</div>
          <div className="text-lg font-bold text-neutral-900 mt-0.5">{formatUZS(stats.averageOrderValue)}</div>
        </div>
        <div className="p-2 border-r border-neutral-100">
          <div className="text-[11px] text-neutral-500 font-medium uppercase">{t('dash_registered_customers')}</div>
          <div className="text-lg font-bold text-neutral-900 mt-0.5">{stats.totalCustomers}</div>
        </div>
        <div className="p-2">
          <div className="text-[11px] text-neutral-500 font-medium uppercase">{t('low_stock_alert')}</div>
          <div className={`text-lg font-bold mt-0.5 ${lowStockAlerts.length > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {lowStockAlerts.length}
          </div>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Revenue vs Expenses Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900">{t('dash_cash_flow_title')}</h3>
              <p className="text-xs text-neutral-500">{t('dash_cash_flow_sub')}</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-red-50 text-red-600 rounded-lg">
              {t('days_7')}
            </span>
          </div>
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#737373" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#737373" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#737373' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#737373' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => (val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : val.toString())}
                />
                <Tooltip
                  formatter={(value) => [formatUZS(value), '']}
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#262626',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#DC2626"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                  name={t('revenue_series')}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#737373"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#colorExp)"
                  name={t('expenses_series')}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Method Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900">{t('dash_payment_channels')}</h3>
            <p className="text-xs text-neutral-500">{t('pay_subtitle')}</p>
          </div>
          {hasAnyPaymentValues ? (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentMethodData} innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [formatUZS(value), t('total')]}
                    contentStyle={{ backgroundColor: '#171717', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-neutral-400 italic">
              {t('empty_payments_title')}
            </div>
          )}
          <div className="space-y-2 pt-2 border-t border-neutral-100">
            {paymentMethodData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-medium text-neutral-700">{item.name}</span>
                </div>
                <span className="font-bold text-neutral-900">{formatUZS(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables: Recent Orders & Operational Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Kitchen & POS Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900">{t('dash_live_orders')}</h3>
              <p className="text-xs text-neutral-500">{t('dash_subtitle')}</p>
            </div>
            <Link to="/pos" className="text-xs font-semibold text-red-600 hover:text-red-700">
              {t('dash_open_pos')} →
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10 text-neutral-400 space-y-1">
              <ShoppingBag className="w-8 h-8 mx-auto text-neutral-300 stroke-1" />
              <p className="text-xs font-bold text-neutral-600">{t('empty_orders_title')}</p>
              <p className="text-[11px] text-neutral-400">{t('empty_orders_desc')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-100 text-neutral-400 font-semibold uppercase">
                    <th className="pb-3">{t('order_col')}</th>
                    <th className="pb-3">{t('table_floor_col')}</th>
                    <th className="pb-3">{t('customer_col')}</th>
                    <th className="pb-3">{t('items_col')}</th>
                    <th className="pb-3">{t('total')}</th>
                    <th className="pb-3 text-right">{t('status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="py-3 font-mono font-bold text-neutral-900">{order.order_number}</td>
                      <td className="py-3">
                        <span className="font-semibold text-neutral-800">{order.table_number}</span>
                        <span className="block text-[10px] text-neutral-400">{order.floor_name}</span>
                      </td>
                      <td className="py-3 font-medium text-neutral-700">{order.customer_name}</td>
                      <td className="py-3 text-neutral-500">
                        {order.items?.length || 0} {t('items_unit')}
                      </td>
                      <td className="py-3 font-bold text-neutral-900">{formatUZS(order.total_amount)}</td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase ${getStatusBadgeStyle(
                            order.status
                          )}`}
                        >
                          {t(`order_status_${order.status}`, order.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Most Popular Dishes */}
        <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900">{t('dash_top_dishes')}</h3>
              <p className="text-xs text-neutral-500">{t('nav_menu')}</p>
            </div>
            <Link to="/menu" className="text-xs font-semibold text-red-600 hover:text-red-700">
              {t('nav_menu')} →
            </Link>
          </div>

          {menuItems.length === 0 ? (
            <div className="text-center py-10 text-neutral-400 space-y-1">
              <UtensilsCrossed className="w-8 h-8 mx-auto text-neutral-300 stroke-1" />
              <p className="text-xs font-bold text-neutral-600">{t('empty_menu_title')}</p>
              <p className="text-[11px] text-neutral-400">{t('empty_menu_desc')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topDishes.map((dish, idx) => (
                <div key={dish.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-50 transition-colors">
                  <span className="w-5 text-xs font-extrabold text-neutral-400 font-mono">0{idx + 1}</span>
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-10 h-10 rounded-lg object-cover border border-neutral-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-neutral-900 truncate">{dish.name}</div>
                    <div className="text-[11px] text-neutral-400">
                      {dish.orders} {t('orders_unit')}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-neutral-900">{formatUZS(dish.revenue)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
