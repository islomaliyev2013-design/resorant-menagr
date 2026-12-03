import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatDate, getStatusBadgeStyle } from '../utils/formatters';
import {
  CalendarDays,
  Plus,
  Clock,
  Phone,
  User,
  Users,
  Grid,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const Reservations = () => {
  const {
    reservations,
    floors,
    tables,
    addReservation,
    cancelReservation,
    seatReservation,
    t,
  } = useRestaurant();

  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // New Reservation Modal State
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('+998 ');
  const [guestCount, setGuestCount] = useState(2);
  const [resDate, setResDate] = useState(new Date().toISOString().split('T')[0]);
  const [resTime, setResTime] = useState('19:00');
  const [selectedFloorId, setSelectedFloorId] = useState(floors[0]?.id || '');
  const [selectedTableId, setSelectedTableId] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  useEffect(() => {
    if (floors.length > 0 && !floors.some((f) => f.id === selectedFloorId)) {
      setSelectedFloorId(floors[0].id);
    }
  }, [floors, selectedFloorId]);

  useEffect(() => {
    const matching = tables.filter((tItem) => tItem.floor_id === selectedFloorId);
    if (matching.length > 0 && !matching.some((tItem) => tItem.id === selectedTableId)) {
      setSelectedTableId(matching[0].id);
    } else if (matching.length === 0) {
      setSelectedTableId('');
    }
  }, [tables, selectedFloorId, selectedTableId]);

  // Filter reservations
  const filteredReservations = reservations.filter((r) => {
    const matchesDate = !dateFilter || r.reservation_date === dateFilter;
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesSearch =
      r.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customer_phone.includes(searchQuery) ||
      r.table_number?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDate && matchesStatus && matchesSearch;
  });

  const availableTablesForSelection = tables.filter((t) => t.floor_id === selectedFloorId);

  const handleCreateReservation = (e) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim() || !selectedTableId) {
      toast.error(t('auth_fill_required'));
      return;
    }

    const tableObj = tables.find((t) => t.id === selectedTableId);
    const floorObj = floors.find((f) => f.id === selectedFloorId);

    const success = addReservation({
      customer_name: guestName,
      customer_phone: guestPhone,
      guest_count: Number(guestCount),
      reservation_date: resDate,
      arrival_time: resTime,
      table_id: selectedTableId,
      table_number: tableObj ? tableObj.table_number : 'T-01',
      floor_name: floorObj ? floorObj.name : 'Main',
      special_requests: specialRequests,
    });

    if (success) {
      setIsNewModalOpen(false);
      setGuestName('');
      setGuestPhone('+998 ');
      setSpecialRequests('');
    }
  };

  const getStatusLabel = (st) => {
    switch (st) {
      case 'confirmed':
        return t('res_status_confirmed', 'Tasdiqlangan');
      case 'seated':
        return t('res_status_seated', 'O\'tqazilgan');
      case 'pending':
        return t('res_status_pending', 'Kutilmoqda');
      case 'cancelled':
        return t('res_status_cancelled', 'Bekor qilingan');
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
              {t('nav_reservations', 'Bron qilish')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('res_subtitle', 'Stollarni bron qilish boshqaruvi')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('res_title', 'Stollarni bron qilish')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('res_subtitle', 'Mehmonlar kelishi, stollarni band qilish va ikki marta bron qilinishining oldini olish')}
          </p>
        </div>

        <button
          onClick={() => {
            if (availableTablesForSelection.length > 0) {
              setSelectedTableId(availableTablesForSelection[0].id);
            }
            setIsNewModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('res_new', 'Yangi bron qilish')}
        </button>
      </div>

      {/* Filter and Date Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Picker Filter */}
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-neutral-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl font-bold text-neutral-800 focus:ring-2 focus:ring-red-500 outline-none"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter('')}
                className="text-[11px] text-neutral-400 hover:text-neutral-700 underline"
              >
                {t('res_all_dates', 'Barcha sanalar')}
              </button>
            )}
          </div>

          {/* Status Filter Tabs */}
          <div className="flex bg-neutral-100 p-1 rounded-xl">
            {[
              { id: 'all', label: t('res_all_statuses', 'Barchasi') },
              { id: 'confirmed', label: t('res_status_confirmed', 'Tasdiqlangan') },
              { id: 'seated', label: t('res_status_seated', 'O\'tqazilgan') },
              { id: 'pending', label: t('res_status_pending', 'Kutilmoqda') },
              { id: 'cancelled', label: t('res_status_cancelled', 'Bekor qilingan') },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === st.id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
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

      {/* Reservations Table / Cards */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredReservations.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-3">
            <CalendarDays className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_reservations_title', 'Bronlar mavjud emas')}</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t('empty_reservations_desc', 'Yangi buyurtmani qayd qilish uchun "+ Yangi bron qilish" tugmasini bosing.')}
            </p>
            <button
              onClick={() => {
                if (availableTablesForSelection.length > 0) {
                  setSelectedTableId(availableTablesForSelection[0].id);
                }
                setIsNewModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all mt-2"
            >
              <Plus className="w-4 h-4" />
              {t('res_new', 'Yangi bron qilish')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('res_guest_info', 'Mehmon ma\'lumotlari')}</th>
                  <th className="py-3 px-4">{t('res_date_time', 'Sana va vaqt')}</th>
                  <th className="py-3 px-4">{t('res_seating', 'Qavat va stol')}</th>
                  <th className="py-3 px-4">{t('res_guests_count', 'Mehmonlar soni')}</th>
                  <th className="py-3 px-4">{t('res_special_req', 'Maxsus istaklar')}</th>
                  <th className="py-3 px-4">{t('status', 'Holat')}</th>
                  <th className="py-3 px-5 text-right">{t('actions', 'Amallar')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredReservations.map((res) => {
                  const isConfirmed = res.status === 'confirmed';
                  const isSeated = res.status === 'seated';
                  const isCancelled = res.status === 'cancelled';

                  return (
                    <tr key={res.id} className="hover:bg-neutral-50/60 transition-colors">
                      {/* Customer Info */}
                      <td className="py-3 px-5">
                        <div className="font-bold text-neutral-900 text-sm">{res.customer_name}</div>
                        <div className="flex items-center gap-1 text-[11px] text-neutral-500 mt-0.5">
                          <Phone className="w-3 h-3 text-neutral-400" />
                          <span>{res.customer_phone}</span>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-neutral-800">{formatDate(res.reservation_date)}</div>
                        <div className="flex items-center gap-1 text-[11px] text-red-600 font-bold font-mono">
                          <Clock className="w-3 h-3" />
                          <span>{res.arrival_time}</span>
                        </div>
                      </td>

                      {/* Seating Details */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-neutral-900 font-mono text-sm">{res.table_number}</div>
                        <div className="text-[11px] text-neutral-400">{res.floor_name}</div>
                      </td>

                      {/* Party Size */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 font-bold text-neutral-800">
                          <Users className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{res.guest_count} {t('table_seats', 'o\'rinli')}</span>
                        </div>
                      </td>

                      {/* Special Requests */}
                      <td className="py-3 px-4 max-w-xs">
                        <span className="text-neutral-600 italic text-[11px] line-clamp-2">
                          {res.special_requests || t('none', 'Mavjud emas')}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${getStatusBadgeStyle(
                            res.status
                          )}`}
                        >
                          {getStatusLabel(res.status)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isConfirmed && (
                            <button
                              onClick={() => seatReservation(res.id)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-sm flex items-center gap-1 transition-all"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {t('res_seat_guests', 'Mehmonlarni o\'tqazish')}
                            </button>
                          )}

                          {!isCancelled && !isSeated && (
                            <button
                              onClick={() => {
                                if (confirm(`${t('res_cancel')}: ${res.customer_name}?`)) {
                                  cancelReservation(res.id);
                                }
                              }}
                              className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title={t('res_cancel', 'Bronni bekor qilish')}
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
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

      {/* New Reservation Modal */}
      {isNewModalOpen && (
        <Modal
          isOpen={isNewModalOpen}
          onClose={() => setIsNewModalOpen(false)}
          title={t('res_new', 'Yangi bron qilish')}
          subtitle={t('res_subtitle', 'Stollarni bron qilish boshqaruvi')}
        >
          <form onSubmit={handleCreateReservation} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  {t('cust_name', 'Mijoz F.I.Sh:')}
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Jasurbek Abdullayev"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  {t('cust_contact', 'Telefon raqami:')}
                </label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('date', 'Sana')}:</label>
                <input
                  type="date"
                  value={resDate}
                  onChange={(e) => setResDate(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('time', 'Vaqt')}:</label>
                <input
                  type="time"
                  value={resTime}
                  onChange={(e) => setResTime(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('res_guests_count', 'Mehmonlar soni')}:</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('nav_tables', 'Qavat')}:</label>
                <select
                  value={selectedFloorId}
                  onChange={(e) => {
                    setSelectedFloorId(e.target.value);
                    const matchingTables = tables.filter((t) => t.floor_id === e.target.value);
                    if (matchingTables.length > 0) setSelectedTableId(matchingTables[0].id);
                  }}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                >
                  {floors.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('table_number', 'Stol')}:</label>
                <select
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                >
                  {availableTablesForSelection.length === 0 ? (
                    <option value="">{t('none', 'Stollar yo\'q')}</option>
                  ) : (
                    availableTablesForSelection.map((tbl) => (
                      <option key={tbl.id} value={tbl.id}>
                        {tbl.table_number} ({t(`table_status_${tbl.status === 'waiting_payment' ? 'waiting' : tbl.status}`, tbl.status)} • {tbl.capacity} {t('table_seats')})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('res_special_req', 'Maxsus istaklar')}:</label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Tug'ilgan kun, shamlar, bolalar stuli..."
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel', 'Bekor qilish')}
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {t('confirm', 'Tasdiqlash')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
