import React, { useMemo } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS } from '../utils/formatters';
import {
  Download,
  Printer,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';

export const FinancialReports = () => {
  const { stats, payments, expenses, menuItems, isFreshMode, t, language } = useRestaurant();

  // Monthly Revenue vs Expense comparison data
  const monthlyData = useMemo(() => {
    const monthsUz = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
    const monthsRu = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthNames = language === 'ru' ? monthsRu : language === 'en' ? monthsEn : monthsUz;

    const demoHistory = [
      { rev: 68000000, exp: 32000000 },
      { rev: 74000000, exp: 35000000 },
      { rev: 82000000, exp: 39000000 },
      { rev: 91000000, exp: 44000000 },
      { rev: 98000000, exp: 46000000 },
    ];

    const list = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

      const realRev = payments
        .filter((p) => p.created_at?.startsWith(ym))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const realExp = expenses
        .filter((e) => (e.expense_date || e.created_at || '').startsWith(ym))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);

      const idx = 4 - i;
      const rev = isFreshMode ? realRev : realRev || demoHistory[idx].rev;
      const exp = isFreshMode ? realExp : realExp || demoHistory[idx].exp;
      list.push({
        period: monthNames[d.getMonth()],
        revenue: rev,
        expenses: exp,
        profit: rev - exp,
      });
    }
    return list;
  }, [payments, expenses, isFreshMode, language]);

  // Real Payment Breakdown
  const paymentMethodPie = [
    { name: t('pay_method_cash'), value: stats.paymentMethods.cash || 0, color: '#16A34A' },
    { name: t('pay_method_click'), value: stats.paymentMethods.click || 0, color: '#0284C7' },
    { name: t('pay_method_card'), value: stats.paymentMethods.card || 0, color: '#9333EA' },
  ];
  const hasPieValues = paymentMethodPie.some((item) => item.value > 0);

  // Most Profitable Menu Dishes
  const profitableItems = menuItems
    .map((dish) => {
      const margin = dish.price - (dish.cost_price || Math.round(dish.price * 0.4));
      const marginPct = dish.price > 0 ? Math.round((margin / dish.price) * 100) : 0;
      return {
        ...dish,
        margin,
        marginPct,
      };
    })
    .sort((a, b) => b.margin - a.margin)
    .slice(0, 6);

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Transaction ID,Date,Order Number,Payment Method,Customer,Amount (UZS)\r\n';
    payments.forEach((p) => {
      csvContent += `${p.transaction_id || ''},${p.created_at},${p.order_number},${p.payment_method},${p.customer_name},${p.amount}\r\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RESTORA_Financial_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(
      language === 'uz'
        ? 'CSV moliyaviy hisobot yuklab olindi!'
        : language === 'ru'
        ? 'Финансовый отчет CSV успешно экспортирован!'
        : 'CSV Financial Ledger exported successfully!'
    );
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_reports')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('rep_subtitle')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">{t('rep_title')}</h2>
          <p className="text-xs text-neutral-500 mt-0.5">{t('rep_subtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-all"
          >
            <Download className="w-4 h-4 text-neutral-600" />
            {t('rep_export_csv')}
          </button>
          <button
            onClick={handlePrintReport}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all"
          >
            <Printer className="w-4 h-4" />
            {t('rep_print_pl')}
          </button>
        </div>
      </div>

      {/* KPI Cards: Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <span className="text-xs text-neutral-400 font-semibold uppercase">{t('rep_gross_revenue')}</span>
          <div className="text-2xl font-black text-neutral-900 mt-2">{formatUZS(stats.totalGrossRevenue)}</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">{t('dash_revenue_desc')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <span className="text-xs text-neutral-400 font-semibold uppercase">{t('rep_total_overheads')}</span>
          <div className="text-2xl font-black text-neutral-900 mt-2">{formatUZS(stats.totalExpenses)}</div>
          <div className="text-xs text-neutral-400 mt-1">{t('exp_subtitle')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <span className="text-xs text-neutral-400 font-semibold uppercase">{t('rep_net_profit')}</span>
          <div className={`text-2xl font-black mt-2 ${stats.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatUZS(stats.netProfit)}
          </div>
          <div className="text-xs text-emerald-600 font-medium mt-1">{t('dash_profit_desc')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <span className="text-xs text-neutral-400 font-semibold uppercase">{t('rep_unpaid_debts')}</span>
          <div className="text-2xl font-black text-red-600 mt-2">{formatUZS(stats.outstandingCustomerDebts)}</div>
          <div className="text-xs text-neutral-400 mt-1">{t('debt_remaining_balance')}</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue vs Expenses Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900">{t('dash_cash_flow_title')}</h3>
              <p className="text-xs text-neutral-500">{t('rep_subtitle')}</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-red-50 text-red-600 rounded-lg">P&L</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#737373' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#737373' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => (val >= 1000000 ? `${(val / 1000000).toFixed(0)}M` : val.toString())}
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
                <Bar dataKey="revenue" fill="#DC2626" radius={[4, 4, 0, 0]} name={t('revenue_series')} />
                <Bar dataKey="expenses" fill="#A3A3A3" radius={[4, 4, 0, 0]} name={t('expenses_series')} />
                <Bar dataKey="profit" fill="#16A34A" radius={[4, 4, 0, 0]} name={t('profit_series')} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Channels Pie */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900">{t('dash_payment_channels')}</h3>
            <p className="text-xs text-neutral-500">{t('pay_subtitle')}</p>
          </div>

          {hasPieValues ? (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentMethodPie} innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {paymentMethodPie.map((entry, index) => (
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
            {paymentMethodPie.map((item) => (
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

      {/* Most Profitable Dishes Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900">{t('rep_margin_analysis')}</h3>
            <p className="text-xs text-neutral-500">{t('menu_subtitle')}</p>
          </div>
          <span className="text-xs font-semibold text-neutral-500">{t('dash_top_dishes')}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-100 text-neutral-400 font-semibold uppercase text-[10px]">
                <th className="pb-3">{t('menu_dish_name')}</th>
                <th className="pb-3">{t('menu_price')}</th>
                <th className="pb-3">{t('rep_cost_price')}</th>
                <th className="pb-3">{t('rep_margin_amount')}</th>
                <th className="pb-3 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {profitableItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-neutral-400 italic">
                    {t('empty_menu_title')}
                  </td>
                </tr>
              ) : (
                profitableItems.map((dish) => (
                  <tr key={dish.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-3 font-bold text-neutral-900 flex items-center gap-3">
                      <img src={dish.image_url} alt={dish.name} className="w-8 h-8 rounded-lg object-cover" />
                      <span>{dish.name}</span>
                    </td>
                    <td className="py-3 font-mono font-bold text-neutral-900">{formatUZS(dish.price)}</td>
                    <td className="py-3 font-mono text-neutral-500">
                      {formatUZS(dish.cost_price || Math.round(dish.price * 0.4))}
                    </td>
                    <td className="py-3 font-mono font-bold text-emerald-600">+{formatUZS(dish.margin)}</td>
                    <td className="py-3 text-right">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[10px]">
                        {dish.marginPct}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
