import React from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { ShieldCheck, UserCheck, Utensils, CreditCard, ChefHat, Info } from 'lucide-react';

export const RoleSwitcherBar = () => {
  const { currentRole, switchRole, currentUser, t } = useRestaurant();

  const roles = [
    {
      id: 'owner',
      label: t('role_owner'),
      icon: ShieldCheck,
      color: 'bg-red-600 text-white shadow-sm shadow-red-500/20',
      description: t('role_desc_owner'),
    },
    {
      id: 'admin',
      label: t('role_admin'),
      icon: UserCheck,
      color: 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20',
      description: t('role_desc_admin'),
    },
    {
      id: 'waiter',
      label: t('role_waiter'),
      icon: Utensils,
      color: 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/20',
      description: t('role_desc_waiter'),
    },
    {
      id: 'cashier',
      label: t('role_cashier'),
      icon: CreditCard,
      color: 'bg-amber-600 text-white shadow-sm shadow-amber-500/20',
      description: t('role_desc_cashier'),
    },
    {
      id: 'chef',
      label: t('role_chef'),
      icon: ChefHat,
      color: 'bg-neutral-800 text-white shadow-sm shadow-neutral-700/20',
      description: t('role_desc_chef'),
    },
  ];

  const activeRoleObj = roles.find((r) => r.id === currentRole) || roles[0];

  return (
    <div className="bg-white border-b border-neutral-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-neutral-500 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
          {t('simulate_role')}
        </span>
        <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
          {roles.map((r) => {
            const Icon = r.icon;
            const isActive = currentRole === r.id;
            return (
              <button
                key={r.id}
                onClick={() => switchRole(r.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                  isActive
                    ? r.color
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                }`}
                title={r.description}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-neutral-500">
        <Info className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
        <span className="truncate">
          {t('active_as')} <strong className="text-neutral-900">{currentUser.full_name}</strong> ({activeRoleObj.label}) — {activeRoleObj.description}
        </span>
      </div>
    </div>
  );
};
