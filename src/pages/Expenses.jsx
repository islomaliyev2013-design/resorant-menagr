import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, formatDate } from '../utils/formatters';
import {
  Receipt,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  TrendingDown,
  Tag,
  Search,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const Expenses = () => {
  const { expenses, addExpense, deleteExpense, stats, t } = useRestaurant();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Add Expense Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expenseName, setExpenseName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('product_purchase');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const categories = [
    { id: 'rent', label: t('exp_rent', 'Bino ijarasi') },
    { id: 'salary', label: t('exp_salary', 'Xodimlar oylik maoshi') },
    { id: 'electricity', label: t('exp_electricity', 'Elektr energiyasi') },
    { id: 'water', label: t('exp_water', 'Suv ta\'minoti') },
    { id: 'gas', label: t('exp_gas', 'Tabiiy gaz') },
    { id: 'product_purchase', label: t('exp_product_purchase', 'Mahsulotlar xaridi') },
    { id: 'equipment', label: t('exp_equipment', 'Oshxona anjomlari') },
    { id: 'maintenance', label: t('exp_maintenance', 'Ta\'mirlash') },
    { id: 'other', label: t('exp_other', 'Boshqa xarajatlar') },
  ];

  const filteredExpenses = expenses.filter((e) => {
    const matchesCat = categoryFilter === 'all' || e.category === categoryFilter;
    const matchesSearch =
      e.expense_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateExpense = (e) => {
    e.preventDefault();
    if (!expenseName.trim() || !amount) {
      toast.error(t('auth_fill_required'));
      return;
    }

    addExpense({
      expense_name: expenseName,
      amount: Number(amount),
      category,
      payment_method: paymentMethod,
      expense_date: expenseDate,
      description,
    });

    setIsModalOpen(false);
    setExpenseName('');
    setAmount('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_expenses', 'Xarajatlar')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('exp_subtitle', 'Ijara, maoshlar va hisobotlar')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('exp_title', 'Xarajatlar boshqaruvi')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('exp_subtitle', 'Ijara, maoshlar, kommunal xizmatlar, mahsulot xaridlari va sof foyda hisobi')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('exp_record', 'Xarajat kiritish')}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('exp_total_overheads', 'Jami operatsion xarajatlar')}</span>
            <TrendingDown className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {formatUZS(stats.totalExpenses)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {expenses.length} {t('nav_expenses', 'xarajatlar')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('exp_net_profit', 'Sof operatsion foyda')}</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className={`text-2xl font-black mt-2 ${stats.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatUZS(stats.netProfit)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('dash_profit_desc', 'Tushum minus barcha xarajatlar')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('rep_margin_analysis', 'Xarajatlar strukturasi')}</span>
            <Tag className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {t('exp_rent', 'Ijara')} & {t('exp_salary', 'Maoshlar')}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            ~68% {t('total', 'jami')}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
              categoryFilter === 'all' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {t('pos_all_categories', 'Barchasi')}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryFilter(c.id)}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                categoryFilter === c.id ? 'bg-red-600 text-white shadow-sm' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredExpenses.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-3">
            <TrendingDown className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_expenses_title', 'Xarajatlar kiritilmagan')}</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t('empty_expenses_desc', 'Ijara, maosh yoki boshqa chiqimlarni qayd etish uchun "+ Xarajat kiritish" tugmasini bosing.')}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all mt-2"
            >
              <Plus className="w-4 h-4" />
              {t('exp_record', 'Xarajat kiritish')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('exp_title_field', 'Xarajat nomi')}</th>
                  <th className="py-3 px-4">{t('exp_category', 'Kategoriyasi')}</th>
                  <th className="py-3 px-4">{t('exp_amount', 'Summasi (UZS)')}</th>
                  <th className="py-3 px-4">{t('date', 'Sana')}</th>
                  <th className="py-3 px-4">{t('debt_payment_method', 'To\'lov turi')}</th>
                  <th className="py-3 px-4">{t('audit_user', 'Mas\'ul')}</th>
                  <th className="py-3 px-5 text-right">{t('actions', 'Amallar')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-neutral-900">{exp.expense_name}</div>
                      {exp.description && (
                        <div className="text-[11px] text-neutral-400 truncate max-w-xs">{exp.description}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-neutral-100 text-neutral-700">
                        {t(`exp_${exp.category}`, exp.category.replace('_', ' '))}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-black text-sm text-red-600">
                      -{formatUZS(exp.amount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-neutral-600">
                      {formatDate(exp.expense_date)}
                    </td>
                    <td className="py-3.5 px-4 uppercase text-[11px] font-semibold text-neutral-600">
                      {exp.payment_method === 'bank_transfer'
                        ? t('exp_bank_transfer')
                        : t(`pay_method_${exp.payment_method}`, exp.payment_method)}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500">
                      {exp.recorded_by}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`${t('confirm_delete_prompt')} "${exp.expense_name}"?`)) {
                            deleteExpense(exp.id);
                          }
                        }}
                        className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title={t('delete', 'O\'chirish')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={t('exp_record', 'Xarajat kiritish')}
          subtitle={t('exp_subtitle', 'Operatsion xarajatlarni buxgalteriyaga kiritish')}
        >
          <form onSubmit={handleCreateExpense} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('exp_title_field', 'Xarajat nomi:')}</label>
              <input
                type="text"
                value={expenseName}
                onChange={(e) => setExpenseName(e.target.value)}
                placeholder="Noyabr oyi tabiiy gaz va isitish to'lovi"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('exp_amount', 'Summasi (so\'m):')}</label>
                <input
                  type="number"
                  step="1000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1500000"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('exp_category', 'Kategoriyasi:')}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('date', 'Sana')}:</label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('debt_payment_method', 'To\'lov usuli:')}</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="bank_transfer">{t('exp_bank_transfer')}</option>
                  <option value="cash">{t('pay_method_cash')}</option>
                  <option value="click">Click</option>
                  <option value="card">{t('pay_method_card')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('notes', 'Izoh / Tafsilotlar')}:</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Hisob-faktura raqami, ta'minotchi tafsilotlari..."
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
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
