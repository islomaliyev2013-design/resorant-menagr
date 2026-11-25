import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, formatDateTime } from '../utils/formatters';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Printer,
  Smartphone,
  DollarSign,
  TrendingUp,
  Receipt,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ReceiptModal } from '../components/common/ReceiptModal';
import { ClickPaymentModal } from '../components/payments/ClickPaymentModal';

export const Payments = () => {
  const { payments, stats, orders, t } = useRestaurant();
  const [methodFilter, setMethodFilter] = useState('all'); // all, cash, click, card
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedPaymentForReceipt, setSelectedPaymentForReceipt] = useState(null);
  const [isClickSimOpen, setIsClickSimOpen] = useState(false);

  const filteredPayments = payments.filter((p) => {
    const matchesMethod = methodFilter === 'all' || p.payment_method === methodFilter;
    const matchesSearch =
      p.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.transaction_id?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMethod && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_payments', 'To\'lovlar')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('pay_subtitle', 'Click, Naqd va Bank terminallari')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('pay_title', 'To\'lovlar va fiskal kassa amallari')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('pay_subtitle', 'Yakunlangan to\'lovlar, Click orqali hisob-faktura, fiskal cheklar va tranzaksiyalar tarixi')}
          </p>
        </div>

        <button
          onClick={() => setIsClickSimOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto"
        >
          <Smartphone className="w-4 h-4" />
          {t('pay_test_click', 'Click tizimini sinash')}
        </button>
      </div>

      {/* KPI Cards: Revenue by Channel */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('pay_total_collected', 'Jami yig\'ilgan tushum')}</span>
            <DollarSign className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {formatUZS(stats.totalGrossRevenue)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {payments.length} {t('pay_title', 'tranzaksiyalar')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('pay_click_online', 'Click orqali to\'lovlar')}</span>
            <Smartphone className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-blue-600 mt-2">
            {formatUZS(stats.paymentMethods.click || 0)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            QR / USSD / Invoice
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('pay_cash_tendered', 'Naqd pul tushumi')}</span>
            <span className="text-emerald-600 font-bold">UZS</span>
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {formatUZS(stats.paymentMethods.cash || 0)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('pay_method_cash', 'Naqd kassa')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('pay_card_pos', 'Bank kartasi (Terminal)')}</span>
            <CreditCard className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-purple-600 mt-2">
            {formatUZS(stats.paymentMethods.card || 0)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            UzCard / Humo / Visa
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex bg-neutral-100 p-1 rounded-xl">
          {[
            { id: 'all', label: t('pos_all_categories', 'Barchasi') },
            { id: 'cash', label: t('pay_method_cash', 'Naqd pul') },
            { id: 'click', label: t('pay_method_click', 'Click') },
            { id: 'card', label: t('pay_method_card', 'Bank kartasi') },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMethodFilter(m.id)}
              className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all ${
                methodFilter === m.id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search', 'Qidirish...')}
            className="w-full pl-9 pr-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredPayments.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-3">
            <Receipt className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_payments_title', 'To\'lovlar tarixi bo\'sh')}</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t('empty_payments_desc', 'Mijozlar hisob-kitob qilganda barcha tranzaksiyalar bu yerda aks etadi.')}
            </p>
            <button
              onClick={() => setIsClickSimOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all mt-2"
            >
              <Smartphone className="w-4 h-4" />
              {t('pay_test_click', 'Click tizimini sinash')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('pay_order_table', 'Buyurtma / Stol')}</th>
                  <th className="py-3 px-4">{t('cust_name', 'Mijoz')}</th>
                  <th className="py-3 px-4">{t('debt_pay_amount', 'Summasi (UZS)')}</th>
                  <th className="py-3 px-4">{t('pay_channel', 'Kanal')}</th>
                  <th className="py-3 px-4">{t('pay_transaction_id', 'Tranzaksiya ID')}</th>
                  <th className="py-3 px-4">{t('pay_cashier', 'Kassir')}</th>
                  <th className="py-3 px-4">{t('res_date_time', 'Sana va vaqt')}</th>
                  <th className="py-3 px-5 text-right">{t('pay_receipt_btn', 'Chek')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <span className="font-mono font-bold text-neutral-900 block">{p.order_number}</span>
                      <span className="text-[11px] text-neutral-400">{t('nav_tables', 'Stol')}: {p.table_number || 'Takeaway'}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-neutral-800">
                      {p.customer_name}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-black text-sm text-neutral-900">
                      {formatUZS(p.amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                          p.payment_method === 'click'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : p.payment_method === 'cash'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}
                      >
                        {p.payment_method}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-neutral-500">
                      {p.transaction_id || 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-600 font-medium">
                      {p.cashier_name || 'Cashier'}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500">
                      {formatDateTime(p.created_at)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => setSelectedPaymentForReceipt(p)}
                        className="px-2.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg font-bold text-[11px] transition-colors flex items-center gap-1 ml-auto"
                        title={t('pay_receipt_btn', 'Chek')}
                      >
                        <Printer className="w-3 h-3 text-neutral-500" />
                        {t('pay_receipt_btn', 'Chek')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Click Simulation Modal */}
      {isClickSimOpen && (
        <ClickPaymentModal
          isOpen={isClickSimOpen}
          onClose={() => setIsClickSimOpen(false)}
          order={{ id: 'ord-sim', order_number: 'ORD-DEMO', total_amount: 385000, table_number: 'VIP-1' }}
        />
      )}

      {/* Printable Receipt Modal */}
      {selectedPaymentForReceipt && (
        <ReceiptModal
          isOpen={Boolean(selectedPaymentForReceipt)}
          onClose={() => setSelectedPaymentForReceipt(null)}
          payment={selectedPaymentForReceipt}
        />
      )}
    </div>
  );
};
