import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, formatDate } from '../utils/formatters';
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  BookOpen,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const Customers = () => {
  const { customers, debts, addCustomer, t } = useRestaurant();
  const [searchQuery, setSearchQuery] = useState('');

  // Add Customer Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  // Selected Profile Modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filteredCustomers = customers.filter(
    (c) =>
      c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateCustomer = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      toast.error('Customer name and phone number are required');
      return;
    }
    addCustomer({
      full_name: fullName,
      phone,
      email,
      notes,
    });
    setIsAddModalOpen(false);
    setFullName('');
    setPhone('+998 ');
    setEmail('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('cust_title', 'Mijozlar bazasi (CRM)')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('cust_spending', 'Xarajatlar tarixi va qarzlar')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('cust_title', 'Mijozlar bazasi')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('cust_subtitle', 'Doimiy mehmonlar ro\'yxati, tashriflar soni, jami sarflagan mablag\'i va qarz qoldiqlari')}
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('cust_add', 'Mijoz qo\'shish')}
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex items-center justify-between text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search', 'Qidirish...')}
            className="w-full pl-9 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>

        <div className="text-xs text-neutral-400">
          {filteredCustomers.length} {t('cust_title', 'mehmonlar')}
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-3">
            <Users className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_customers_title', 'Mijozlar ro\'yxati bo\'sh')}</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t('empty_customers_desc', 'Mehmonlaringizni qo\'shish uchun "+ Mijoz qo\'shish" tugmasidan foydalaning.')}
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all mt-2"
            >
              <Plus className="w-4 h-4" />
              {t('cust_add', 'Mijoz qo\'shish')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('cust_name', 'Mijoz F.I.Sh:')}</th>
                  <th className="py-3 px-4">{t('cust_contact', 'Telefon raqami')}</th>
                  <th className="py-3 px-4">{t('cust_visits', 'Tashriflar soni')}</th>
                  <th className="py-3 px-4">{t('cust_spending', 'Jami xarajatlari')}</th>
                  <th className="py-3 px-4">{t('cust_debt', 'Qarzdorligi')}</th>
                  <th className="py-3 px-5 text-right">{t('actions', 'Amallar')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredCustomers.map((cust) => {
                  const hasDebt = (cust.outstanding_debt || 0) > 0;
                  return (
                    <tr key={cust.id} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-neutral-900 text-sm">{cust.full_name}</div>
                        {cust.notes && (
                          <div className="text-[11px] text-neutral-400 truncate max-w-xs">{cust.notes}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-neutral-800">{cust.phone}</div>
                        {cust.email && <div className="text-[11px] text-neutral-400">{cust.email}</div>}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-neutral-800">
                        {cust.total_visits || 1}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-neutral-900">
                        {formatUZS(cust.total_spending)}
                      </td>
                      <td className="py-3.5 px-4">
                        {hasDebt ? (
                          <span className="font-mono font-black text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                            {formatUZS(cust.outstanding_debt)}
                          </span>
                        ) : (
                          <span className="text-emerald-600 font-bold text-[11px]">{t('cust_no_debt', 'Qarzi yo\'q')}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => setSelectedCustomer(cust)}
                          className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg font-bold text-[11px] transition-colors"
                        >
                          {t('cust_profile', 'Profilni ko\'rish')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Profile Modal */}
      {selectedCustomer && (
        <Modal
          isOpen={Boolean(selectedCustomer)}
          onClose={() => setSelectedCustomer(null)}
          title={selectedCustomer.full_name}
          subtitle={`Member: ${formatDate(selectedCustomer.created_at)}`}
        >
          <div className="space-y-4">
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 grid grid-cols-3 gap-3 text-center text-xs">
              <div>
                <span className="text-[10px] text-neutral-400 uppercase font-bold">{t('cust_visits', 'Tashriflar')}</span>
                <div className="text-base font-black text-neutral-900 mt-0.5">
                  {selectedCustomer.total_visits || 1}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 uppercase font-bold">{t('cust_spending', 'Xarajatlar')}</span>
                <div className="text-base font-black text-neutral-900 mt-0.5">
                  {formatUZS(selectedCustomer.total_spending)}
                </div>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 uppercase font-bold">{t('cust_debt', 'Qarzdorlik')}</span>
                <div className={`text-base font-black mt-0.5 ${(selectedCustomer.outstanding_debt || 0) > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {formatUZS(selectedCustomer.outstanding_debt || 0)}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">{t('cust_contact', 'Telefon')}:</span>
                <span className="font-bold text-neutral-900">{selectedCustomer.phone}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Email:</span>
                <span className="text-neutral-900">{selectedCustomer.email || t('none', 'Kiritilmagan')}</span>
              </div>
              <div className="py-1.5">
                <span className="text-neutral-500 block mb-1">{t('notes', 'Izoh va istaklar')}:</span>
                <p className="text-neutral-700 bg-neutral-50 p-2.5 rounded-lg border border-neutral-200 italic">
                  {selectedCustomer.notes || t('none', 'Mavjud emas')}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold"
              >
                {t('close', 'Yopish')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title={t('cust_add', 'Mijoz qo\'shish')}
        >
          <form onSubmit={handleCreateCustomer} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('cust_name', 'Mijoz F.I.Sh:')}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sardor Aliyev"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('cust_contact', 'Telefon raqami:')}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Email:</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@domain.uz"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('notes', 'Maxsus istaklar / Izohlar')}:</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="VIP mehmon, doimiy stol afzalligi..."
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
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
