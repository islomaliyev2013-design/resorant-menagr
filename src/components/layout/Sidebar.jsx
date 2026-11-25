import React from 'react';
import { NavLink } from 'react-router-dom';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  LayoutDashboard,
  Grid,
  ShoppingBag,
  ChefHat,
  CalendarDays,
  UtensilsCrossed,
  Boxes,
  Users,
  BookOpen,
  CreditCard,
  Receipt,
  UserCheck,
  TrendingUp,
  History,
  Settings,
  Flame,
} from 'lucide-react';

export const Sidebar = () => {
  const { currentRole, debts, t } = useRestaurant();

  const role = currentRole.toLowerCase();
  const isOwner = role === 'owner';
  const isAdmin = role === 'admin' || isOwner;
  const isWaiter = role === 'waiter' || isAdmin;
  const isCashier = role === 'cashier' || isAdmin;
  const isChef = role === 'chef' || isAdmin;

  const totalActiveDebts = debts.filter((d) => d.status !== 'paid').length;

  // Nav Items configured per role permissions
  const navItems = [
    {
      to: '/',
      label: t('nav_dashboard'),
      icon: LayoutDashboard,
      visible: true,
    },
    {
      to: '/tables',
      label: t('nav_tables'),
      icon: Grid,
      visible: isWaiter || isCashier,
    },
    {
      to: '/pos',
      label: t('nav_pos'),
      icon: ShoppingBag,
      visible: isWaiter || isCashier,
    },
    {
      to: '/kds',
      label: t('nav_kds'),
      icon: ChefHat,
      visible: isChef,
      badge: 'LIVE',
    },
    {
      to: '/reservations',
      label: t('nav_reservations'),
      icon: CalendarDays,
      visible: isWaiter || isAdmin,
    },
    {
      to: '/menu',
      label: t('nav_menu'),
      icon: UtensilsCrossed,
      visible: isAdmin || isChef,
    },
    {
      to: '/inventory',
      label: t('nav_inventory'),
      icon: Boxes,
      visible: isAdmin || isChef,
    },
    {
      to: '/customers',
      label: t('nav_customers'),
      icon: Users,
      visible: isWaiter || isCashier,
    },
    {
      to: '/debts',
      label: t('nav_debts'),
      icon: BookOpen,
      visible: isCashier,
      badge: totalActiveDebts > 0 ? totalActiveDebts : null,
      badgeColor: 'bg-red-600 text-white',
    },
    {
      to: '/payments',
      label: t('nav_payments'),
      icon: CreditCard,
      visible: isCashier,
    },
    {
      to: '/expenses',
      label: t('nav_expenses'),
      icon: Receipt,
      visible: isAdmin,
    },
    {
      to: '/employees',
      label: t('nav_employees'),
      icon: UserCheck,
      visible: isAdmin,
    },
    {
      to: '/reports',
      label: t('nav_reports'),
      icon: TrendingUp,
      visible: isAdmin,
    },
    {
      to: '/audit-logs',
      label: t('nav_audit_logs'),
      icon: History,
      visible: isAdmin,
    },
    {
      to: '/settings',
      label: t('nav_settings'),
      icon: Settings,
      visible: isOwner || role === 'admin',
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#E5E5E5] flex flex-col shrink-0 h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-[#E5E5E5]">
        <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-500/20">
          <Flame className="w-5 h-5 fill-white" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg text-neutral-900 tracking-tight leading-none flex items-center gap-1">
            RESTORA
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          </h1>
          <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-widest mt-0.5">
            {t('brand_subtitle')}
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
          {t('brand_subtitle')}
        </div>
        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-red-50 text-red-600 font-semibold shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/70'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0 transition-colors group-hover:text-red-600" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      item.badgeColor || 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-[#E5E5E5] bg-[#F8F8F8]/50 text-[11px] text-neutral-400">
        <div className="flex justify-between items-center">
          <span>{t('version_label')}</span>
          <span className="text-emerald-600 font-semibold">{t('online')}</span>
        </div>
      </div>
    </aside>
  );
};
