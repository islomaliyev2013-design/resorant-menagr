import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatDateTime } from '../utils/formatters';
import {
  History,
  Search,
  Filter,
  ShieldCheck,
  User,
  Clock,
  FileText,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const AuditLogs = () => {
  const { auditLogs, t } = useRestaurant();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesType = typeFilter === 'all' || log.action_type === typeFilter;
    const matchesSearch =
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entity_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action_type.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getActionBadgeColor = (actionType) => {
    if (actionType.includes('created') || actionType.includes('processed')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (actionType.includes('debt')) {
      return 'bg-red-50 text-red-700 border-red-200';
    }
    if (actionType.includes('updated') || actionType.includes('changed')) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    if (actionType.includes('alert') || actionType.includes('cancelled')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-neutral-100 text-neutral-700 border-neutral-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_audit_logs', 'Amallar tarixi')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('audit_integrity', 'Xavfsiz audit jurnali')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('audit_title', 'Amallar tarixi va audit jurnali')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('audit_subtitle', 'Har bir buyurtma, to\'lov, qarz, stol holati va xodim harakatining o\'zgarmas qaydi')}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-500 bg-neutral-50 px-4 py-2.5 rounded-xl border border-neutral-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{t('audit_integrity', 'Audit jurnali himoyasi')}: <strong>{t('online', 'Faol')}</strong></span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex bg-neutral-100 p-1 rounded-xl">
          {[
            { id: 'all', label: t('pos_all_categories', 'Barchasi') },
            { id: 'payment_processed', label: t('nav_payments', 'To\'lovlar') },
            { id: 'debt_registered', label: t('nav_debts', 'Qarzlar') },
            { id: 'order_created', label: t('pos_title', 'Buyurtmalar') },
            { id: 'table_status_changed', label: t('nav_tables', 'Stollar') },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setTypeFilter(type.id)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                typeFilter === type.id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {type.label}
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

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-2">
            <History className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_audit_title', 'Amallar tarixi bo\'sh')}</h4>
            <p className="text-xs text-neutral-400">
              {t('empty_audit_desc', 'Tizimda bajarilgan harakatlar avtomatik tarzda bu yerga yoziladi.')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('audit_timestamp', 'Vaqt')}</th>
                  <th className="py-3 px-4">{t('audit_action', 'Amal turi')}</th>
                  <th className="py-3 px-4">{t('audit_user', 'Mas\'ul shaxs')}</th>
                  <th className="py-3 px-4">{t('audit_entity', 'Obyekt')}</th>
                  <th className="py-3 px-5">{t('audit_details', 'Batafsil ma\'lumot')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-neutral-500 whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getActionBadgeColor(
                          log.action_type
                        )}`}
                      >
                        {log.action_type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-neutral-900 whitespace-nowrap">
                      {log.user_name || 'System Monitor'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-neutral-500 uppercase">
                      {log.entity_name}
                    </td>
                    <td className="py-3.5 px-5 text-neutral-800 font-medium">
                      {log.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
