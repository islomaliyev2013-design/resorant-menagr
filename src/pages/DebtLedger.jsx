import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, formatDate, getStatusBadgeStyle } from '../utils/formatters';
import {
  BookOpen,
  Plus,
  CreditCard,
  DollarSign,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Phone,
  User,
  History,
  FileText,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const DebtLedger = () => {
  const { debts, customers, addCustomer, registerDebt, recordDebtPayment, t } = useRestaurant();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, unpaid, partially_paid, paid

  // Record Payment Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash'); // cash, click, card
  const [payNotes, setPayNotes] = useState('');

  // Register New Debt Modal
  const [isNewDebtModalOpen, setIsNewDebtModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [inlineCustName, setInlineCustName] = useState('');
  const [inlineCustPhone, setInlineCustPhone] = useState('+998 ');
  const [debtAmount, setDebtAmount] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [debtDesc, setDebtDesc] = useState('');

  // Debt History Modal
  const [viewHistoryDebt, setViewHistoryDebt] = useState(null);

  const filteredDebts = debts.filter((d) => {
    const matchesSearch =
      d.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.customer_phone.includes(searchQuery) ||
      d.order_id?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalOutstandingBalance = debts
    .filter((d) => d.status !== 'paid')
    .reduce((sum, d) => sum + Number(d.remaining_balance || 0), 0);

  const totalCollectedDebt = debts.reduce((sum, d) => sum + Number(d.paid_amount || 0), 0);

  const handleOpenPay = (debt) => {
    setSelectedDebt(debt);
    setPaymentAmount(debt.remaining_balance.toString());
    setPayNotes(debt.customer_name);
    setIsPayModalOpen(true);
  };

  const handleSavePayment = (e) => {
    e.preventDefault();
    if (!paymentAmount || Number(paymentAmount) <= 0) {
      toast.error(t('auth_fill_required'));
      return;
    }
    if (Number(paymentAmount) > selectedDebt.remaining_balance) {
      toast.error(`${t('debt_remaining_balance')}: ${formatUZS(selectedDebt.remaining_balance)}`);
      return;
    }

    recordDebtPayment({
      debt_id: selectedDebt.id,
      amount: Number(paymentAmount),
      payment_method: paymentMethod,
      notes: payNotes,
    });
    setIsPayModalOpen(false);
  };

  const handleCreateDebt = (e) => {
    e.preventDefault();
    if (!debtAmount || Number(debtAmount) <= 0) {
      toast.error(t('auth_fill_required'));
      return;
    }

    let targetCustomer = customers.find((c) => c.id === customerId);
    if (!targetCustomer) {
      if (!inlineCustName.trim()) {
        toast.error(t('auth_fill_required'));
        return;
      }
      targetCustomer = addCustomer({
        full_name: inlineCustName.trim(),
        phone: inlineCustPhone.trim() || '+998',
      });
    }

    registerDebt({
      customer_id: targetCustomer.id,
      customer_name: targetCustomer.full_name,
      customer_phone: targetCustomer.phone || '',
      amount: Number(debtAmount),
      due_date: dueDate,
      description: debtDesc || '-',
    });

    setIsNewDebtModalOpen(false);
    setInlineCustName('');
    setInlineCustPhone('+998 ');
    setDebtAmount('');
    setDebtDesc('');
  };

  const getStatusText = (st) => {
    switch (st) {
      case 'unpaid':
        return t('debt_status_unpaid', 'To\'lanmagan');
      case 'partially_paid':
        return t('debt_status_partial', 'Qisman to\'langan');
      case 'paid':
        return t('debt_status_paid', 'To\'liq to\'langan');
      default:
        return st;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_debts', 'Qarz daftarchasi')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('debt_subtitle', 'Mijoz qarzlarini qayd etish')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('debt_title', 'Qarz daftarchasi (Mijozlar hisob-kitobi)')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('debt_subtitle', 'Mijoz qarzlarini qayd etish, qisman to\'lovlarni qabul qilish (Naqd / Click / Karta) va to\'liq tarix')}
          </p>
        </div>

        <button
          onClick={() => {
            if (customers.length > 0) setCustomerId(customers[0].id);
            setIsNewDebtModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('debt_record_new', 'Yangi qarz yozish')}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('debt_total_outstanding', 'Jami undirilishi kerak bo\'lgan qarz')}</span>
            <BookOpen className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">
            {formatUZS(totalOutstandingBalance)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {debts.filter((d) => d.status !== 'paid').length} {t('dash_open_records', 'ta ochiq qarz')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('debt_total_recovered', 'Undirilgan / Qaytarilgan summa')}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {formatUZS(totalCollectedDebt)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('pay_total_collected', 'Kassaga qabul qilingan')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('debt_active_debtors', 'Qarzdor mehmonlar soni')}</span>
            <User className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {debts.filter((d) => d.status !== 'paid').length}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('cust_title', 'Mijozlar')}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex bg-neutral-100 p-1 rounded-xl">
          {[
            { id: 'all', label: t('pos_all_categories', 'Barchasi') },
            { id: 'unpaid', label: t('debt_status_unpaid', 'To\'lanmagan') },
            { id: 'partially_paid', label: t('debt_status_partial', 'Qisman to\'langan') },
            { id: 'paid', label: t('debt_status_paid', 'To\'liq to\'langan') },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                statusFilter === st.id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {st.label}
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

      {/* Debt Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredDebts.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-3">
            <BookOpen className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_debts_title', 'Qarzlar mavjud emas')}</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t('empty_debts_desc', 'Qarz daftarchasi toza. Barcha mijozlar hisob-kitob qilgan.')}
            </p>
            <button
              onClick={() => {
                if (customers.length > 0) setCustomerId(customers[0].id);
                setIsNewDebtModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all mt-2"
            >
              <Plus className="w-4 h-4" />
              {t('debt_record_new', 'Yangi qarz yozish')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('res_guest_info', 'Mijoz ma\'lumotlari')}</th>
                  <th className="py-3 px-4">{t('debt_original', 'Boshlang\'ich qarz')}</th>
                  <th className="py-3 px-4">{t('debt_paid_so_far', 'To\'langan qism')}</th>
                  <th className="py-3 px-4">{t('debt_remaining_balance', 'Qolgan qarz')}</th>
                  <th className="py-3 px-4">{t('debt_due_date', 'To\'lash muddati')}</th>
                  <th className="py-3 px-4">{t('status', 'Holat')}</th>
                  <th className="py-3 px-5 text-right">{t('actions', 'Amallar')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredDebts.map((debt) => {
                  const isPaid = debt.status === 'paid';
                  return (
                    <tr key={debt.id} className="hover:bg-neutral-50/60 transition-colors">
                      {/* Customer */}
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-neutral-900 text-sm">{debt.customer_name}</div>
                        <div className="text-[11px] text-neutral-500 mt-0.5">{debt.customer_phone}</div>
                        <div className="text-[10px] text-neutral-400 italic line-clamp-1 mt-0.5">
                          {debt.description}
                        </div>
                      </td>

                      {/* Original Debt */}
                      <td className="py-3.5 px-4 font-mono font-bold text-neutral-800">
                        {formatUZS(debt.amount)}
                      </td>

                      {/* Paid Amount */}
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">
                        {formatUZS(debt.paid_amount)}
                      </td>

                      {/* Remaining Balance */}
                      <td className="py-3.5 px-4 font-mono font-black text-sm">
                        <span className={debt.remaining_balance > 0 ? 'text-red-600' : 'text-neutral-400'}>
                          {formatUZS(debt.remaining_balance)}
                        </span>
                      </td>

                      {/* Due Date */}
                      <td className="py-3.5 px-4 font-mono text-neutral-600">
                        {debt.due_date ? formatDate(debt.due_date) : t('none', 'Muddatsiz')}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${getStatusBadgeStyle(
                            debt.status
                          )}`}
                        >
                          {getStatusText(debt.status)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isPaid && (
                            <button
                              onClick={() => handleOpenPay(debt)}
                              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-[11px] shadow-sm flex items-center gap-1 transition-all"
                            >
                              <DollarSign className="w-3 h-3" />
                              {t('debt_record_payment', 'To\'lov')}
                            </button>
                          )}

                          <button
                            onClick={() => setViewHistoryDebt(debt)}
                            className="px-2.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg font-bold text-[11px] transition-colors flex items-center gap-1"
                            title={t('debt_history', 'Tarix')}
                          >
                            <History className="w-3 h-3 text-neutral-500" />
                            {t('debt_history', 'Tarix')} ({debt.payments?.length || 0})
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Debt Payment Modal */}
      {isPayModalOpen && (
        <Modal
          isOpen={isPayModalOpen}
          onClose={() => setIsPayModalOpen(false)}
          title={`${t('debt_record_payment', 'To\'lov qabul qilish')}: ${selectedDebt?.customer_name}`}
          subtitle={`${t('debt_remaining_balance', 'Qolgan qarz')}: ${formatUZS(selectedDebt?.remaining_balance)}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSavePayment} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                {t('debt_pay_amount', 'To\'lov summasi (so\'m):')}
              </label>
              <input
                type="number"
                step="1000"
                min="1000"
                max={selectedDebt?.remaining_balance}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('debt_payment_method', 'To\'lov turi:')}</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'cash', label: t('pay_method_cash', 'Naqd pul') },
                  { id: 'click', label: t('pay_method_click', 'Click') },
                  { id: 'card', label: t('pay_method_card', 'Bank kartasi') },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                      paymentMethod === m.id
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('notes', 'Izoh')}:</label>
              <input
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel', 'Bekor qilish')}
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {t('confirm', 'Tasdiqlash')} ({formatUZS(paymentAmount || 0)})
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Payment Ledger History Modal */}
      {viewHistoryDebt && (
        <Modal
          isOpen={Boolean(viewHistoryDebt)}
          onClose={() => setViewHistoryDebt(null)}
          title={`${t('debt_history', 'To\'lovlar tarixi')}: ${viewHistoryDebt.customer_name}`}
          subtitle={`${t('debt_original', 'Jami qarz')}: ${formatUZS(viewHistoryDebt.amount)} • ${t('debt_remaining_balance', 'Qoldiq')}: ${formatUZS(viewHistoryDebt.remaining_balance)}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs">
              <span className="text-neutral-400 font-bold uppercase text-[10px] block">{t('notes', 'Qarz izohi')}</span>
              <p className="text-neutral-800 font-medium mt-0.5">{viewHistoryDebt.description}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider mb-2">
                {t('debt_history', 'To\'lovlar')} ({viewHistoryDebt.payments?.length || 0}):
              </h4>
              {viewHistoryDebt.payments?.length === 0 ? (
                <p className="text-xs text-neutral-400 italic">{t('empty_payments_title', 'Hozircha to\'lovlar yo\'q.')}</p>
              ) : (
                <div className="space-y-2">
                  {viewHistoryDebt.payments.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 bg-white border border-neutral-200 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-emerald-600 font-mono text-sm">
                          +{formatUZS(p.amount)}
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          {formatDate(p.date)} • <strong className="uppercase">{p.payment_method}</strong>
                        </div>
                        {p.notes && <div className="text-[11px] text-neutral-500 italic mt-0.5">{p.notes}</div>}
                      </div>
                      <div className="text-right text-[11px] text-neutral-400">
                        {p.received_by}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewHistoryDebt(null)}
                className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold"
              >
                {t('close', 'Yopish')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Register New Debt Modal */}
      {isNewDebtModalOpen && (
        <Modal
          isOpen={isNewDebtModalOpen}
          onClose={() => setIsNewDebtModalOpen(false)}
          title={t('debt_record_new', 'Yangi qarz yozish')}
          subtitle={t('debt_subtitle', 'Qarz daftarchasiga kiritish')}
        >
          <form onSubmit={handleCreateDebt} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('cust_name', 'Mijoz:')}</label>
              {customers.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={inlineCustName}
                    onChange={(e) => setInlineCustName(e.target.value)}
                    placeholder={t('cust_name')}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                  <input
                    type="tel"
                    value={inlineCustPhone}
                    onChange={(e) => setInlineCustPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
              ) : (
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.phone})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('debt_pay_amount', 'Qarz summasi (so\'m):')}</label>
                <input
                  type="number"
                  step="1000"
                  value={debtAmount}
                  onChange={(e) => setDebtAmount(e.target.value)}
                  placeholder="350000"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('debt_due_date', 'To\'lash muddati')}:</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('notes', 'Sabab / Izoh')}:</label>
              <textarea
                value={debtDesc}
                onChange={(e) => setDebtDesc(e.target.value)}
                placeholder="Bank terminali ishlamadi, keyinroq to'lashga kelishildi..."
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewDebtModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel', 'Bekor qilish')}
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {t('save', 'Saqlash')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
