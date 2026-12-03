import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { translations } from '../locales/translations';
import {
  initialRestaurantSettings,
  initialFloors,
  initialTables,
  initialCategories,
  initialMenuItems,
  initialIngredients,
  initialCustomers,
  initialDebts,
  initialOrders,
  initialReservations,
  initialPayments,
  initialExpenses,
  initialEmployees,
  initialAuditLogs,
} from '../types/initialData';
import { calculateOrderTotals } from '../utils/formatters';

const RestaurantContext = createContext(null);

const STORAGE_KEY = 'restora_state_v1';
const ACCOUNTS_KEY = 'restora_accounts_v1';
const AUTH_USER_KEY = 'restora_auth_user_v1';
const DEMO_WS_KEY = 'restora_demo_ws_v1';

const getEmptySettings = (lang = 'uz', restaurantName = '') => ({
  ...initialRestaurantSettings,
  name:
    restaurantName ||
    (lang === 'ru' ? 'Новый Ресторан' : lang === 'en' ? 'New Restaurant' : 'Yangi Restoran'),
  address: '',
  phone: '',
  email: '',
  taxNumber: '',
  receiptHeader: restaurantName || 'RESTORA',
  receiptFooter:
    lang === 'ru'
      ? 'Спасибо за ваш визит!'
      : lang === 'en'
      ? 'Thank you for dining with us!'
      : 'Tashrifingiz uchun tashakkur!',
});

export const RestaurantProvider = ({ children }) => {
  // Multilingual State: 'uz' (default), 'ru', 'en'
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('restora_lang') || 'uz';
  });

  const msg = (uz, ru, en) => (language === 'ru' ? ru : language === 'en' ? en : uz);

  const setLanguage = (newLang) => {
    setLanguageState(newLang);
    localStorage.setItem('restora_lang', newLang);
    const changedMsg = translations[newLang]?.toast_lang_changed || 'Language changed';
    toast.success(changedMsg, {
      icon: newLang === 'uz' ? '🇺🇿' : newLang === 'ru' ? '🇷🇺' : '🇬🇧',
    });
  };

  useEffect(() => {
    document.documentElement.lang = language;
    const titles = {
      uz: 'RESTORA — Restoran Boshqaruv Tizimi',
      ru: 'RESTORA — Система управления рестораном',
      en: 'RESTORA — Restaurant Management System',
    };
    document.title = titles[language] || titles.en;
  }, [language]);

  const t = (key, fallback = '') => {
    return translations[language]?.[key] || translations['en']?.[key] || fallback || key;
  };

  // Auth User & Active Workspace
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const activeWsKey = authUser?.workspaceKey || STORAGE_KEY;

  // Fresh Mode (0 dan butunlay boshlash) flag
  const [isFreshMode, setIsFreshMode] = useState(() => {
    return localStorage.getItem(`${activeWsKey}_isFreshMode`) === 'true';
  });

  // Load stored item from specific workspace prefix
  const loadStoredFromWs = (wsKey, key, fallback) => {
    try {
      const saved = localStorage.getItem(`${wsKey}_${key}`);
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) {
      console.warn(`Error loading ${key} from storage:`, e);
      return fallback;
    }
  };

  const [settings, setSettings] = useState(() =>
    loadStoredFromWs(activeWsKey, 'settings', isFreshMode ? getEmptySettings(language) : initialRestaurantSettings)
  );
  const [floors, setFloors] = useState(() => loadStoredFromWs(activeWsKey, 'floors', isFreshMode ? [] : initialFloors));
  const [tables, setTables] = useState(() => loadStoredFromWs(activeWsKey, 'tables', isFreshMode ? [] : initialTables));
  const [categories, setCategories] = useState(() =>
    loadStoredFromWs(activeWsKey, 'categories', isFreshMode ? [] : initialCategories)
  );
  const [menuItems, setMenuItems] = useState(() =>
    loadStoredFromWs(activeWsKey, 'menuItems', isFreshMode ? [] : initialMenuItems)
  );
  const [ingredients, setIngredients] = useState(() =>
    loadStoredFromWs(activeWsKey, 'ingredients', isFreshMode ? [] : initialIngredients)
  );
  const [customers, setCustomers] = useState(() =>
    loadStoredFromWs(activeWsKey, 'customers', isFreshMode ? [] : initialCustomers)
  );
  const [debts, setDebts] = useState(() => loadStoredFromWs(activeWsKey, 'debts', isFreshMode ? [] : initialDebts));
  const [orders, setOrders] = useState(() => loadStoredFromWs(activeWsKey, 'orders', isFreshMode ? [] : initialOrders));
  const [reservations, setReservations] = useState(() =>
    loadStoredFromWs(activeWsKey, 'reservations', isFreshMode ? [] : initialReservations)
  );
  const [payments, setPayments] = useState(() =>
    loadStoredFromWs(activeWsKey, 'payments', isFreshMode ? [] : initialPayments)
  );
  const [expenses, setExpenses] = useState(() =>
    loadStoredFromWs(activeWsKey, 'expenses', isFreshMode ? [] : initialExpenses)
  );
  const [employees, setEmployees] = useState(() =>
    loadStoredFromWs(activeWsKey, 'employees', isFreshMode ? [] : initialEmployees)
  );
  const [auditLogs, setAuditLogs] = useState(() =>
    loadStoredFromWs(activeWsKey, 'auditLogs', isFreshMode ? [] : initialAuditLogs)
  );

  // Current Active User & Role (owner, admin, waiter, cashier, chef)
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('restora_role') || 'owner';
  });

  const currentUser = useMemo(() => {
    if (authUser && !authUser.isDemo && currentRole === 'owner') {
      return {
        id: authUser.id,
        full_name: authUser.full_name || authUser.email,
        position: 'owner',
        role_label: t('role_owner'),
      };
    }
    const emp = employees.find((e) => e.position.toLowerCase() === currentRole.toLowerCase());
    return (
      emp || {
        id: 'usr-default',
        full_name: authUser?.full_name || t(`role_${currentRole}`),
        position: currentRole,
        role_label: t(`role_${currentRole}`),
      }
    );
  }, [currentRole, employees, authUser, language]);

  // Sync state to active workspace in LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${activeWsKey}_settings`, JSON.stringify(settings));
      localStorage.setItem(`${activeWsKey}_floors`, JSON.stringify(floors));
      localStorage.setItem(`${activeWsKey}_tables`, JSON.stringify(tables));
      localStorage.setItem(`${activeWsKey}_categories`, JSON.stringify(categories));
      localStorage.setItem(`${activeWsKey}_menuItems`, JSON.stringify(menuItems));
      localStorage.setItem(`${activeWsKey}_ingredients`, JSON.stringify(ingredients));
      localStorage.setItem(`${activeWsKey}_customers`, JSON.stringify(customers));
      localStorage.setItem(`${activeWsKey}_debts`, JSON.stringify(debts));
      localStorage.setItem(`${activeWsKey}_orders`, JSON.stringify(orders));
      localStorage.setItem(`${activeWsKey}_reservations`, JSON.stringify(reservations));
      localStorage.setItem(`${activeWsKey}_payments`, JSON.stringify(payments));
      localStorage.setItem(`${activeWsKey}_expenses`, JSON.stringify(expenses));
      localStorage.setItem(`${activeWsKey}_employees`, JSON.stringify(employees));
      localStorage.setItem(`${activeWsKey}_auditLogs`, JSON.stringify(auditLogs));
      localStorage.setItem(`${activeWsKey}_isFreshMode`, String(isFreshMode));
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
  }, [
    activeWsKey,
    isFreshMode,
    settings,
    floors,
    tables,
    categories,
    menuItems,
    ingredients,
    customers,
    debts,
    orders,
    reservations,
    payments,
    expenses,
    employees,
    auditLogs,
  ]);

  // Helper to apply a blank 0-state into memory for a workspace
  const applyEmptyStateToMemory = (wsKey, restaurantName = '') => {
    const blankSettings = getEmptySettings(language, restaurantName);
    setSettings(blankSettings);
    setFloors([]);
    setTables([]);
    setCategories([]);
    setMenuItems([]);
    setIngredients([]);
    setCustomers([]);
    setDebts([]);
    setOrders([]);
    setReservations([]);
    setPayments([]);
    setExpenses([]);
    setEmployees([]);
    setAuditLogs([]);
    setIsFreshMode(true);
    localStorage.setItem(`${wsKey}_isFreshMode`, 'true');
  };

  // Helper to load an existing workspace (or fallback to empty/demo)
  const applyWorkspaceFromStorage = (wsKey, defaultEmpty = true, restaurantName = '') => {
    const freshFlag = localStorage.getItem(`${wsKey}_isFreshMode`);
    const shouldBeEmpty = freshFlag === 'true' || (freshFlag === null && defaultEmpty);
    if (shouldBeEmpty && !localStorage.getItem(`${wsKey}_settings`)) {
      applyEmptyStateToMemory(wsKey, restaurantName);
      return;
    }
    setIsFreshMode(freshFlag === 'true' || defaultEmpty);
    setSettings(loadStoredFromWs(wsKey, 'settings', shouldBeEmpty ? getEmptySettings(language, restaurantName) : initialRestaurantSettings));
    setFloors(loadStoredFromWs(wsKey, 'floors', shouldBeEmpty ? [] : initialFloors));
    setTables(loadStoredFromWs(wsKey, 'tables', shouldBeEmpty ? [] : initialTables));
    setCategories(loadStoredFromWs(wsKey, 'categories', shouldBeEmpty ? [] : initialCategories));
    setMenuItems(loadStoredFromWs(wsKey, 'menuItems', shouldBeEmpty ? [] : initialMenuItems));
    setIngredients(loadStoredFromWs(wsKey, 'ingredients', shouldBeEmpty ? [] : initialIngredients));
    setCustomers(loadStoredFromWs(wsKey, 'customers', shouldBeEmpty ? [] : initialCustomers));
    setDebts(loadStoredFromWs(wsKey, 'debts', shouldBeEmpty ? [] : initialDebts));
    setOrders(loadStoredFromWs(wsKey, 'orders', shouldBeEmpty ? [] : initialOrders));
    setReservations(loadStoredFromWs(wsKey, 'reservations', shouldBeEmpty ? [] : initialReservations));
    setPayments(loadStoredFromWs(wsKey, 'payments', shouldBeEmpty ? [] : initialPayments));
    setExpenses(loadStoredFromWs(wsKey, 'expenses', shouldBeEmpty ? [] : initialExpenses));
    setEmployees(loadStoredFromWs(wsKey, 'employees', shouldBeEmpty ? [] : initialEmployees));
    setAuditLogs(loadStoredFromWs(wsKey, 'auditLogs', shouldBeEmpty ? [] : initialAuditLogs));
  };

  // ==========================================
  // AUTHENTICATION & WORKSPACE SWITCHING
  // ==========================================
  const getRegisteredAccounts = () => {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const registerAccount = ({ email, password, fullName, restaurantName, cleanSlate = true }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = getRegisteredAccounts();
    if (accounts.some((acc) => acc.email === normalizedEmail)) {
      toast.error(t('auth_account_exists'));
      return false;
    }

    const sanitizedKey = `restora_ws_${normalizedEmail.replace(/[^a-z0-9]/g, '_')}`;
    const newAccount = {
      id: `usr-${Date.now()}`,
      email: normalizedEmail,
      password,
      full_name: fullName.trim(),
      restaurant_name: restaurantName.trim(),
      role: 'owner',
      workspaceKey: sanitizedKey,
      created_at: new Date().toISOString(),
    };

    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));

    const userSession = {
      id: newAccount.id,
      email: newAccount.email,
      full_name: newAccount.full_name,
      restaurant_name: newAccount.restaurant_name,
      role: 'owner',
      workspaceKey: sanitizedKey,
      isDemo: false,
    };

    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userSession));
    localStorage.setItem('restora_role', 'owner');
    setAuthUser(userSession);
    setCurrentRole('owner');

    if (cleanSlate) {
      applyEmptyStateToMemory(sanitizedKey, newAccount.restaurant_name);
    } else {
      setSettings({ ...initialRestaurantSettings, name: newAccount.restaurant_name });
      setFloors(initialFloors);
      setTables(initialTables);
      setCategories(initialCategories);
      setMenuItems(initialMenuItems);
      setIngredients(initialIngredients);
      setCustomers(initialCustomers);
      setDebts(initialDebts);
      setOrders(initialOrders);
      setReservations(initialReservations);
      setPayments(initialPayments);
      setExpenses(initialExpenses);
      setEmployees(initialEmployees);
      setAuditLogs(initialAuditLogs);
      setIsFreshMode(false);
    }

    toast.success(
      msg(
        'Yangi hisob yaratildi! Restoran 0 dan toza holatda tayyorlandi.',
        'Новый аккаунт создан! Ресторан открыт с 0 (чистый лист).',
        'Account created! Restaurant initialized from 0.'
      )
    );
    return true;
  };

  const loginAccount = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = getRegisteredAccounts();
    const found = accounts.find((acc) => acc.email === normalizedEmail && acc.password === password);
    if (!found) {
      toast.error(t('auth_invalid_creds'));
      return false;
    }

    const userSession = {
      id: found.id,
      email: found.email,
      full_name: found.full_name,
      restaurant_name: found.restaurant_name,
      role: found.role || 'owner',
      workspaceKey: found.workspaceKey,
      isDemo: false,
    };

    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userSession));
    localStorage.setItem('restora_role', userSession.role);
    setAuthUser(userSession);
    setCurrentRole(userSession.role);
    applyWorkspaceFromStorage(found.workspaceKey, true, found.restaurant_name);

    toast.success(msg('Tizimga muvaffaqiyatli kirildi!', 'Успешный вход в систему!', 'Signed in successfully!'));
    return true;
  };

  const resetAccountPassword = ({ email, newPassword }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = getRegisteredAccounts();
    const idx = accounts.findIndex((acc) => acc.email === normalizedEmail);
    if (idx === -1) {
      toast.error(t('auth_email_not_found'));
      return false;
    }
    const updated = accounts.map((acc, i) => (i === idx ? { ...acc, password: newPassword } : acc));
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
    toast.success(t('auth_password_updated'));
    return true;
  };

  const loginDemoRole = (role = 'owner') => {
    const demoSession = {
      id: `demo-${role}`,
      email: `${role}@restora.uz`,
      full_name: '',
      restaurant_name: initialRestaurantSettings.name,
      role,
      workspaceKey: DEMO_WS_KEY,
      isDemo: true,
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(demoSession));
    localStorage.setItem('restora_role', role);
    setAuthUser(demoSession);
    setCurrentRole(role);

    const hasSavedDemo = Boolean(localStorage.getItem(`${DEMO_WS_KEY}_settings`));
    if (hasSavedDemo) {
      applyWorkspaceFromStorage(DEMO_WS_KEY, false, initialRestaurantSettings.name);
    } else {
      setSettings(initialRestaurantSettings);
      setFloors(initialFloors);
      setTables(initialTables);
      setCategories(initialCategories);
      setMenuItems(initialMenuItems);
      setIngredients(initialIngredients);
      setCustomers(initialCustomers);
      setDebts(initialDebts);
      setOrders(initialOrders);
      setReservations(initialReservations);
      setPayments(initialPayments);
      setExpenses(initialExpenses);
      setEmployees(initialEmployees);
      setAuditLogs(initialAuditLogs);
      setIsFreshMode(false);
    }
    toast.success(`${t(`role_${role}`)} — ${t('demo_mode_active')}`, { icon: '🛡️' });
  };

  const logout = () => {
    localStorage.removeItem(AUTH_USER_KEY);
    setAuthUser(null);
    toast(msg('Tizimdan chiqildi', 'Вы вышли из системы', 'Signed out'), { icon: '👋' });
  };

  // Role Switcher
  const switchRole = (role) => {
    setCurrentRole(role);
    localStorage.setItem('restora_role', role);
    toast.success(`${t(`role_${role}`)}`, {
      icon: '🛡️',
      style: { borderRadius: '10px', background: '#171717', color: '#fff' },
    });
  };

  // Audit Logger
  const logAudit = (action_type, entity_name, entity_id, description, metadata = null) => {
    const newLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      action_type,
      user_name: currentUser.full_name,
      user_id: currentUser.id,
      entity_name,
      entity_id,
      description,
      metadata,
      created_at: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Reset to default demo data
  const resetDemoData = () => {
    setSettings(initialRestaurantSettings);
    setFloors(initialFloors);
    setTables(initialTables);
    setCategories(initialCategories);
    setMenuItems(initialMenuItems);
    setIngredients(initialIngredients);
    setCustomers(initialCustomers);
    setDebts(initialDebts);
    setOrders(initialOrders);
    setReservations(initialReservations);
    setPayments(initialPayments);
    setExpenses(initialExpenses);
    setEmployees(initialEmployees);
    setAuditLogs(initialAuditLogs);
    setIsFreshMode(false);
    localStorage.setItem(`${activeWsKey}_isFreshMode`, 'false');
    toast.success(t('demo_mode_active'), { icon: '🍽️' });
  };

  // Start Completely from 0 (Fresh / Clean Slate)
  const startFresh = (customInfo = {}) => {
    const wsKey = customInfo.workspaceKey || (authUser ? authUser.workspaceKey : `restora_ws_fresh`);
    if (!authUser) {
      const freshSession = {
        id: `usr-${Date.now()}`,
        email: 'owner@restaurant.local',
        full_name: customInfo.fullName || t('role_owner'),
        restaurant_name: customInfo.restaurantName || msg('Yangi Restoran', 'Новый Ресторан', 'New Restaurant'),
        role: 'owner',
        workspaceKey: wsKey,
        isDemo: false,
      };
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(freshSession));
      setAuthUser(freshSession);
    }
    setCurrentRole('owner');
    localStorage.setItem('restora_role', 'owner');
    applyEmptyStateToMemory(wsKey, customInfo.restaurantName || '');
    toast.success(
      msg(
        "0 dan toza rejim yoqildi! Stollar va menyuni o'zingiz qo'shing.",
        'Включен чистый режим с 0! Добавьте столы и меню самостоятельно.',
        'Started fresh from 0! Add your floors, tables, and menu yourself.'
      ),
      { icon: '✨', duration: 4000 }
    );
  };

  // ==========================================
  // FLOORS & TABLES
  // ==========================================
  const addFloor = (floorData) => {
    const newFloor = {
      id: `floor-${Date.now()}`,
      floor_number: floors.length + 1,
      is_active: true,
      ...floorData,
    };
    setFloors((prev) => [...prev, newFloor]);
    logAudit('floor_created', 'floors', newFloor.id, `Created floor: ${newFloor.name}`);
    toast.success(msg(`Qavat qo'shildi: "${newFloor.name}"`, `Зал добавлен: "${newFloor.name}"`, `Floor "${newFloor.name}" added`));
    return newFloor;
  };

  const updateFloor = (id, data) => {
    setFloors((prev) => prev.map((f) => (f.id === id ? { ...f, ...data } : f)));
    logAudit('floor_updated', 'floors', id, `Updated floor ${data.name || id}`);
    toast.success(msg('Qavat yangilandi', 'Зал обновлен', 'Floor updated'));
  };

  const deleteFloor = (id) => {
    const hasTables = tables.some((tItem) => tItem.floor_id === id);
    if (hasTables) {
      toast.error(
        msg(
          'Bu qavatda stollar mavjud! Avval stollarni o\'chiring.',
          'На этом этаже есть столы! Сначала удалите или перенесите столы.',
          'Cannot delete floor with tables. Remove tables first.'
        )
      );
      return false;
    }
    const floor = floors.find((f) => f.id === id);
    setFloors((prev) => prev.filter((f) => f.id !== id));
    logAudit('floor_deleted', 'floors', id, `Deleted floor: ${floor?.name}`);
    toast.success(msg('Qavat o\'chirildi', 'Зал удален', 'Floor deleted'));
    return true;
  };

  const addTable = (tableData) => {
    const newTable = {
      id: `table-${Date.now()}`,
      status: 'available',
      pos_x: 50,
      pos_y: 50,
      shape: 'rectangle',
      ...tableData,
    };
    setTables((prev) => [...prev, newTable]);
    logAudit('table_created', 'restaurant_tables', newTable.id, `Created Table ${newTable.table_number}`);
    toast.success(msg(`Stol qo'shildi: ${newTable.table_number}`, `Стол добавлен: ${newTable.table_number}`, `Table ${newTable.table_number} added`));
    return newTable;
  };

  const updateTable = (id, data) => {
    setTables((prev) => prev.map((tItem) => (tItem.id === id ? { ...tItem, ...data } : tItem)));
    logAudit('table_updated', 'restaurant_tables', id, `Updated Table details`);
    toast.success(msg('Stol yangilandi', 'Стол обновлен', 'Table updated'));
  };

  const deleteTable = (id) => {
    const table = tables.find((tItem) => tItem.id === id);
    if (table?.status === 'occupied' || table?.current_order_id) {
      toast.error(
        msg(
          'Band stolni o\'chirib bo\'lmaydi.',
          'Нельзя удалить занятый стол.',
          'Cannot delete table with active order.'
        )
      );
      return false;
    }
    setTables((prev) => prev.filter((tItem) => tItem.id !== id));
    logAudit('table_deleted', 'restaurant_tables', id, `Deleted Table ${table?.table_number}`);
    toast.success(msg('Stol o\'chirildi', 'Стол удален', 'Table deleted'));
    return true;
  };

  const updateTableStatus = (id, status) => {
    setTables((prev) =>
      prev.map((tItem) => {
        if (tItem.id === id) {
          const updated = { ...tItem, status };
          if (status === 'available') {
            updated.current_customer = null;
            updated.current_order_id = null;
            updated.order_total = 0;
            updated.reservation_time = null;
          }
          return updated;
        }
        return tItem;
      })
    );
    logAudit('table_status_changed', 'restaurant_tables', id, `Changed table status to ${status}`);
  };

  const transferTableCustomer = (sourceTableId, targetTableId) => {
    const source = tables.find((tItem) => tItem.id === sourceTableId);
    const target = tables.find((tItem) => tItem.id === targetTableId);

    if (!source || !target) return false;
    if (target.status !== 'available') {
      toast.error(
        msg(
          `Tanlangan stol (${target.table_number}) bo'sh emas!`,
          `Выбранный стол (${target.table_number}) не свободен!`,
          `Target table ${target.table_number} is not available!`
        )
      );
      return false;
    }

    if (source.current_order_id) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === source.current_order_id
            ? { ...o, table_id: target.id, table_number: target.table_number }
            : o
        )
      );
    }

    setTables((prev) =>
      prev.map((tItem) => {
        if (tItem.id === sourceTableId) {
          return {
            ...tItem,
            status: 'cleaning',
            current_customer: null,
            current_order_id: null,
            order_total: 0,
          };
        }
        if (tItem.id === targetTableId) {
          return {
            ...tItem,
            status: 'occupied',
            current_customer: source.current_customer,
            current_order_id: source.current_order_id,
            order_total: source.order_total,
            current_waiter_id: source.current_waiter_id,
            waiter_name: source.waiter_name,
          };
        }
        return tItem;
      })
    );

    logAudit(
      'table_transferred',
      'restaurant_tables',
      targetTableId,
      `Transferred guest & order from ${source.table_number} to ${target.table_number}`
    );
    toast.success(
      msg(
        `${source.table_number} -> ${target.table_number} ko'chirildi`,
        `Пересажено с ${source.table_number} на ${target.table_number}`,
        `Transferred from ${source.table_number} to ${target.table_number}`
      )
    );
    return true;
  };

  const mergeTables = (primaryTableId, secondaryTableId) => {
    const primary = tables.find((tItem) => tItem.id === primaryTableId);
    const secondary = tables.find((tItem) => tItem.id === secondaryTableId);
    if (!primary || !secondary) return false;

    if (primary.current_order_id && secondary.current_order_id) {
      const order1 = orders.find((o) => o.id === primary.current_order_id);
      const order2 = orders.find((o) => o.id === secondary.current_order_id);
      if (order1 && order2) {
        const mergedItems = [...order1.items, ...order2.items];
        const calc = calculateOrderTotals(mergedItems, 0, settings.taxRate, settings.serviceChargeRate);
        setOrders((prev) =>
          prev.map((o) => {
            if (o.id === order1.id) {
              return { ...o, items: mergedItems, ...calc };
            }
            if (o.id === order2.id) {
              return { ...o, status: 'cancelled', notes: `Merged into ${order1.order_number}` };
            }
            return o;
          })
        );
      }
    }

    setTables((prev) =>
      prev.map((tItem) =>
        tItem.id === secondaryTableId
          ? { ...tItem, status: 'available', current_customer: null, current_order_id: null, order_total: 0 }
          : tItem
      )
    );

    logAudit('table_merged', 'restaurant_tables', primaryTableId, `Merged table ${secondary.table_number} into ${primary.table_number}`);
    toast.success(
      msg(
        `${secondary.table_number} va ${primary.table_number} birlashtirildi`,
        `Столы ${secondary.table_number} и ${primary.table_number} объединены`,
        `Merged Table ${secondary.table_number} into ${primary.table_number}`
      )
    );
    return true;
  };

  // ==========================================
  // RESERVATIONS
  // ==========================================
  const addReservation = (reservationData) => {
    const conflict = reservations.find(
      (r) =>
        r.table_id === reservationData.table_id &&
        r.reservation_date === reservationData.reservation_date &&
        r.arrival_time === reservationData.arrival_time &&
        r.status !== 'cancelled'
    );

    if (conflict) {
      toast.error(
        msg(
          'Bu stol ushbu sana va vaqtda allaqachon bron qilingan!',
          'Этот стол уже забронирован на выбранную дату и время!',
          'Table is already reserved for this date and time!'
        )
      );
      return false;
    }

    const newRes = {
      id: `res-${Date.now()}`,
      status: 'confirmed',
      created_at: new Date().toISOString(),
      ...reservationData,
    };

    setReservations((prev) => [newRes, ...prev]);

    const todayStr = new Date().toISOString().split('T')[0];
    if (newRes.reservation_date === todayStr && newRes.table_id) {
      setTables((prev) =>
        prev.map((tItem) =>
          tItem.id === newRes.table_id
            ? {
                ...tItem,
                status: tItem.status === 'available' ? 'reserved' : tItem.status,
                current_customer: newRes.customer_name,
                reservation_time: newRes.arrival_time,
              }
            : tItem
        )
      );
    }

    logAudit('reservation_created', 'reservations', newRes.id, `Reservation booked for ${newRes.customer_name} at Table ${newRes.table_number}`);
    toast.success(
      msg(
        `Bron tasdiqlandi: ${newRes.customer_name}`,
        `Бронь подтверждена: ${newRes.customer_name}`,
        `Reservation confirmed for ${newRes.customer_name}`
      )
    );
    return newRes;
  };

  const updateReservation = (id, data) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)));
    logAudit('reservation_updated', 'reservations', id, `Updated reservation`);
    toast.success(msg('Bron yangilandi', 'Бронь обновлена', 'Reservation updated'));
  };

  const cancelReservation = (id, reason = '') => {
    const res = reservations.find((r) => r.id === id);
    if (!res) return;

    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: 'cancelled', special_requests: reason ? `${r.special_requests || ''} [${reason}]` : r.special_requests }
          : r
      )
    );

    if (res.table_id) {
      setTables((prev) =>
        prev.map((tItem) =>
          tItem.id === res.table_id && tItem.status === 'reserved'
            ? { ...tItem, status: 'available', current_customer: null, reservation_time: null }
            : tItem
        )
      );
    }

    logAudit('reservation_cancelled', 'reservations', id, `Cancelled reservation for ${res.customer_name}`);
    toast.success(msg('Bron bekor qilindi', 'Бронь отменена', 'Reservation cancelled'));
  };

  const seatReservation = (id) => {
    const res = reservations.find((r) => r.id === id);
    if (!res) return;

    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'seated' } : r)));

    if (res.table_id) {
      setTables((prev) =>
        prev.map((tItem) =>
          tItem.id === res.table_id
            ? {
                ...tItem,
                status: 'occupied',
                current_customer: res.customer_name,
                current_waiter_id: currentUser.id,
                waiter_name: currentUser.full_name,
              }
            : tItem
        )
      );
    }

    logAudit('reservation_seated', 'reservations', id, `Guests seated for ${res.customer_name}`);
    toast.success(msg(`Mehmonlar o'tqazildi: ${res.customer_name}`, `Гости рассажены: ${res.customer_name}`, `${res.customer_name} seated successfully`));
  };

  // ==========================================
  // MENU & CATEGORIES
  // ==========================================
  const addMenuItem = (itemData) => {
    const newItem = {
      id: `menu-${Date.now()}`,
      is_available: true,
      cost_price: Math.round(itemData.price * 0.4),
      ingredients: [],
      ...itemData,
    };
    setMenuItems((prev) => [...prev, newItem]);
    logAudit('menu_item_created', 'menu_items', newItem.id, `Added dish "${newItem.name}" (${newItem.price} UZS)`);
    toast.success(msg(`Taom qo'shildi: "${newItem.name}"`, `Блюдо добавлено: "${newItem.name}"`, `Dish "${newItem.name}" added`));
    return newItem;
  };

  const updateMenuItem = (id, data) => {
    setMenuItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...data } : item)));
    logAudit('menu_item_updated', 'menu_items', id, `Updated dish`);
    toast.success(msg('Taom yangilandi', 'Блюдо обновлено', 'Dish updated'));
  };

  const deleteMenuItem = (id) => {
    const item = menuItems.find((m) => m.id === id);
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    logAudit('menu_item_deleted', 'menu_items', id, `Removed dish "${item?.name}"`);
    toast.success(msg('Taom o\'chirildi', 'Блюдо удалено', 'Dish deleted'));
  };

  const toggleItemAvailability = (id) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = !item.is_available;
          logAudit('menu_item_availability', 'menu_items', id, `Dish "${item.name}" marked ${next ? 'Available' : 'Unavailable'}`);
          toast(
            next
              ? `"${item.name}" — ${t('menu_available')}`
              : `"${item.name}" — ${t('menu_unavailable')}`,
            { icon: next ? '✅' : '⏸️' }
          );
          return { ...item, is_available: next };
        }
        return item;
      })
    );
  };

  const addCategory = (name, icon = 'Utensils') => {
    const newCat = {
      id: `cat-${Date.now()}`,
      name,
      icon,
      count: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    logAudit('category_created', 'menu_categories', newCat.id, `Created category: ${name}`);
    toast.success(msg(`Toifa yaratildi: "${name}"`, `Категория создана: "${name}"`, `Category "${name}" created`));
    return newCat;
  };

  // ==========================================
  // INVENTORY & WAREHOUSE
  // ==========================================
  const addIngredient = (data) => {
    const newIng = {
      id: `ing-${Date.now()}`,
      current_stock: Number(data.current_stock || 0),
      min_stock_alert: Number(data.min_stock_alert || 5),
      cost_per_unit: Number(data.cost_per_unit || 0),
      unit: data.unit || 'kg',
      ...data,
    };
    setIngredients((prev) => [...prev, newIng]);
    logAudit('ingredient_created', 'ingredients', newIng.id, `Added ingredient ${newIng.name}`);
    toast.success(msg(`Xomashyo qo'shildi: "${newIng.name}"`, `Сырье добавлено: "${newIng.name}"`, `Ingredient "${newIng.name}" added`));
    return newIng;
  };

  const updateIngredient = (id, data) => {
    setIngredients((prev) => prev.map((ing) => (ing.id === id ? { ...ing, ...data } : ing)));
    logAudit('ingredient_updated', 'ingredients', id, `Updated ingredient`);
    toast.success(msg('Xomashyo yangilandi', 'Сырье обновлено', 'Ingredient updated'));
  };

  const adjustStock = (id, quantityDelta, reason = 'Manual Restock') => {
    setIngredients((prev) =>
      prev.map((ing) => {
        if (ing.id === id) {
          const newStock = Math.max(0, ing.current_stock + Number(quantityDelta));
          logAudit(
            'stock_adjusted',
            'ingredients',
            id,
            `Stock adjusted for ${ing.name}: ${ing.current_stock} -> ${newStock} ${ing.unit} (${reason})`
          );
          return { ...ing, current_stock: newStock };
        }
        return ing;
      })
    );
    toast.success(msg('Ombor qoldig\'i yangilandi', 'Остаток на складе обновлен', 'Stock level updated'));
  };

  const lowStockAlerts = useMemo(() => {
    return ingredients.filter((ing) => ing.current_stock <= ing.min_stock_alert);
  }, [ingredients]);

  // ==========================================
  // POS & ORDERS
  // ==========================================
  const createOrder = ({ table_id, customer_id, customer_name, order_type = 'dine_in', items = [], discount_percent = 0 }) => {
    const table = tables.find((tItem) => tItem.id === table_id);
    const orderNum = `ORD-${Date.now().toString().slice(-4)}`;
    const calc = calculateOrderTotals(items, discount_percent, settings.taxRate, settings.serviceChargeRate);

    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: orderNum,
      table_id,
      table_number: table ? table.table_number : t('pos_takeaway'),
      floor_name: table ? floors.find((f) => f.id === table.floor_id)?.name || '' : t('direct_order'),
      customer_id: customer_id || null,
      customer_name: customer_name || table?.current_customer || t('pos_guest'),
      waiter_id: currentUser.id,
      waiter_name: currentUser.full_name,
      status: 'new',
      order_type,
      items: items.map((it, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        menu_item_id: it.id,
        item_name: it.name,
        unit_price: it.price,
        quantity: it.quantity || 1,
        total_price: (it.price || 0) * (it.quantity || 1),
        special_instructions: it.special_instructions || '',
        status: 'new',
      })),
      ...calc,
      payment_status: 'unpaid',
      created_at: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (table_id) {
      setTables((prev) =>
        prev.map((tItem) =>
          tItem.id === table_id
            ? {
                ...tItem,
                status: 'occupied',
                current_customer: newOrder.customer_name,
                current_order_id: newOrder.id,
                order_total: newOrder.total_amount,
                current_waiter_id: currentUser.id,
                waiter_name: currentUser.full_name,
              }
            : tItem
        )
      );
    }

    logAudit('order_created', 'orders', newOrder.id, `Created ${newOrder.order_number} for ${newOrder.table_number}`);
    toast.success(msg(`Buyurtma yaratildi: ${newOrder.order_number}`, `Заказ создан: ${newOrder.order_number}`, `Order ${newOrder.order_number} placed!`));
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: newStatus,
            items: o.items.map((it) => (it.status !== 'cancelled' ? { ...it, status: newStatus } : it)),
          };
        }
        return o;
      })
    );

    const order = orders.find((o) => o.id === orderId);
    if (order && order.table_id && newStatus === 'served') {
      setTables((prev) => prev.map((tItem) => (tItem.id === order.table_id ? { ...tItem, status: 'waiting_payment' } : tItem)));
    }

    logAudit('order_status_updated', 'orders', orderId, `Order status changed to ${newStatus}`);
    const statusLabel = t(`order_status_${newStatus}`, newStatus);
    toast.success(`${t('status')}: ${statusLabel}`);
  };

  const updateOrderItemStatus = (orderId, itemId, itemStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedItems = o.items.map((it) => (it.id === itemId ? { ...it, status: itemStatus } : it));
          return { ...o, items: updatedItems };
        }
        return o;
      })
    );
  };

  const completeOrderAndDeductStock = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    order.items.forEach((orderItem) => {
      const menuItem = menuItems.find((m) => m.id === orderItem.menu_item_id);
      if (menuItem && menuItem.ingredients && menuItem.ingredients.length > 0) {
        menuItem.ingredients.forEach((rec) => {
          const deductAmount = rec.quantity * orderItem.quantity;
          setIngredients((prev) =>
            prev.map((ing) => {
              if (ing.id === rec.ingredient_id) {
                const newStock = Math.max(0, ing.current_stock - deductAmount);
                return { ...ing, current_stock: Number(newStock.toFixed(3)) };
              }
              return ing;
            })
          );
        });
      }
    });

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'completed', payment_status: 'paid' } : o))
    );

    if (order.table_id) {
      setTables((prev) =>
        prev.map((tItem) =>
          tItem.id === order.table_id
            ? {
                ...tItem,
                status: 'cleaning',
                current_customer: null,
                current_order_id: null,
                order_total: 0,
              }
            : tItem
        )
      );
    }

    logAudit(
      'order_completed_and_deducted',
      'orders',
      orderId,
      `Completed Order ${order.order_number}. Ingredients automatically deducted.`
    );
  };

  // ==========================================
  // CUSTOMERS & DEBT LEDGER (QARZ DAFTARCHASI)
  // ==========================================
  const addCustomer = (customerData) => {
    const newCust = {
      id: `cust-${Date.now()}`,
      total_visits: 1,
      total_spending: 0,
      outstanding_debt: 0,
      created_at: new Date().toISOString(),
      ...customerData,
    };
    setCustomers((prev) => [...prev, newCust]);
    logAudit('customer_created', 'customers', newCust.id, `Added customer: ${newCust.full_name}`);
    toast.success(msg(`Mijoz qo'shildi: ${newCust.full_name}`, `Гость добавлен: ${newCust.full_name}`, `Customer ${newCust.full_name} added`));
    return newCust;
  };

  const registerDebt = ({ customer_id, customer_name, customer_phone, order_id, amount, due_date, description }) => {
    const parsedAmount = Number(amount);
    const newDebt = {
      id: `debt-${Date.now()}`,
      customer_id,
      customer_name,
      customer_phone,
      order_id: order_id || null,
      amount: parsedAmount,
      paid_amount: 0,
      remaining_balance: parsedAmount,
      status: 'unpaid',
      due_date: due_date || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      description: description || '-',
      registered_by: currentUser.full_name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      payments: [],
    };

    setDebts((prev) => [newDebt, ...prev]);

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer_id ? { ...c, outstanding_debt: (c.outstanding_debt || 0) + parsedAmount } : c
      )
    );

    if (order_id) {
      setOrders((prev) =>
        prev.map((o) => (o.id === order_id ? { ...o, payment_status: 'debt', status: 'completed' } : o))
      );
      const order = orders.find((o) => o.id === order_id);
      if (order && order.table_id) {
        setTables((prev) =>
          prev.map((tItem) =>
            tItem.id === order.table_id
              ? { ...tItem, status: 'cleaning', current_customer: null, current_order_id: null, order_total: 0 }
              : tItem
          )
        );
      }
    }

    logAudit('debt_registered', 'customer_debts', newDebt.id, `Registered debt of ${parsedAmount} UZS for ${customer_name}`);
    toast.success(
      msg(
        `Qarz yozildi: ${parsedAmount} UZS`,
        `Долг записан: ${parsedAmount} UZS`,
        `Debt of ${parsedAmount} UZS recorded`
      )
    );
    return newDebt;
  };

  const recordDebtPayment = ({ debt_id, amount, payment_method = 'cash', notes = '' }) => {
    const payAmount = Number(amount);
    const debt = debts.find((d) => d.id === debt_id);
    if (!debt) return false;

    const newPaidTotal = debt.paid_amount + payAmount;
    const newRemaining = Math.max(0, debt.amount - newPaidTotal);
    const newStatus = newRemaining === 0 ? 'paid' : 'partially_paid';

    const paymentRecord = {
      id: `dpay-${Date.now()}`,
      amount: payAmount,
      payment_method,
      received_by: currentUser.full_name,
      date: new Date().toISOString(),
      notes,
    };

    setDebts((prev) =>
      prev.map((d) =>
        d.id === debt_id
          ? {
              ...d,
              paid_amount: newPaidTotal,
              remaining_balance: newRemaining,
              status: newStatus,
              updated_at: new Date().toISOString(),
              payments: [paymentRecord, ...d.payments],
            }
          : d
      )
    );

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === debt.customer_id
          ? { ...c, outstanding_debt: Math.max(0, (c.outstanding_debt || 0) - payAmount) }
          : c
      )
    );

    const genPayment = {
      id: `pay-debt-${Date.now()}`,
      order_id: debt.order_id || 'debt-settle',
      order_number: 'DEBT-PAY',
      table_number: '-',
      customer_name: debt.customer_name,
      amount: payAmount,
      payment_method,
      status: 'completed',
      transaction_id: `DEBT-TX-${Date.now().toString().slice(-6)}`,
      cashier_name: currentUser.full_name,
      created_at: new Date().toISOString(),
    };
    setPayments((prev) => [genPayment, ...prev]);

    logAudit(
      'debt_payment_received',
      'customer_debts',
      debt_id,
      `Received ${payAmount} UZS payment via ${payment_method} from ${debt.customer_name}`
    );
    toast.success(
      msg(
        `Qarz to'lovi qabul qilindi: ${payAmount} UZS`,
        `Оплата долга принята: ${payAmount} UZS`,
        `Debt payment of ${payAmount} UZS recorded!`
      )
    );
    return true;
  };

  // ==========================================
  // PAYMENTS & CLICK INTEGRATION
  // ==========================================
  const processPayment = ({
    order_id,
    amount,
    payment_method,
    cash_received = 0,
    cash_change = 0,
    transaction_id = null,
    click_payment_id = null,
    notes = '',
  }) => {
    const order = orders.find((o) => o.id === order_id);
    const txId = transaction_id || `${payment_method.toUpperCase()}-TX-${Date.now().toString().slice(-6)}`;

    const newPayment = {
      id: `pay-${Date.now()}`,
      order_id,
      order_number: order ? order.order_number : t('direct_order'),
      table_number: order ? order.table_number : '-',
      customer_name: order ? order.customer_name : t('pos_guest'),
      amount: Number(amount),
      payment_method,
      status: 'completed',
      transaction_id: txId,
      click_payment_id,
      cash_received: Number(cash_received),
      cash_change: Number(cash_change),
      cashier_name: currentUser.full_name,
      notes,
      created_at: new Date().toISOString(),
    };

    setPayments((prev) => [newPayment, ...prev]);

    if (order_id) {
      completeOrderAndDeductStock(order_id);
    }

    logAudit(
      'payment_processed',
      'payments',
      newPayment.id,
      `Processed ${payment_method.toUpperCase()} payment of ${amount} UZS for ${order?.order_number || ''}`
    );
    toast.success(
      msg(
        `To'lov qabul qilindi: ${amount} UZS`,
        `Оплата проведена: ${amount} UZS`,
        `Payment of ${amount} UZS completed!`
      )
    );
    return newPayment;
  };

  // ==========================================
  // EXPENSES
  // ==========================================
  const addExpense = (expenseData) => {
    const newExp = {
      id: `exp-${Date.now()}`,
      expense_date: new Date().toISOString().split('T')[0],
      recorded_by: currentUser.full_name,
      created_at: new Date().toISOString(),
      ...expenseData,
      amount: Number(expenseData.amount),
    };
    setExpenses((prev) => [newExp, ...prev]);
    logAudit('expense_created', 'expenses', newExp.id, `Recorded expense: ${newExp.expense_name} (${newExp.amount} UZS)`);
    toast.success(msg(`Xarajat kiritildi: "${newExp.expense_name}"`, `Расход записан: "${newExp.expense_name}"`, `Expense "${newExp.expense_name}" recorded`));
    return newExp;
  };

  const deleteExpense = (id) => {
    const exp = expenses.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    logAudit('expense_deleted', 'expenses', id, `Removed expense ${exp?.expense_name}`);
    toast.success(msg('Xarajat o\'chirildi', 'Расход удален', 'Expense deleted'));
  };

  // ==========================================
  // EMPLOYEES & SALARIES
  // ==========================================
  const addEmployee = (data) => {
    const newEmp = {
      id: `emp-${Date.now()}`,
      employment_status: 'active',
      salary: Number(data.salary || 0),
      hire_date: new Date().toISOString().split('T')[0],
      permissions: ['standard'],
      ...data,
    };
    setEmployees((prev) => [...prev, newEmp]);
    logAudit('employee_added', 'employees', newEmp.id, `Registered employee: ${newEmp.full_name} (${newEmp.position})`);
    toast.success(msg(`Xodim qo'shildi: ${newEmp.full_name}`, `Сотрудник добавлен: ${newEmp.full_name}`, `Employee ${newEmp.full_name} added`));
    return newEmp;
  };

  const updateEmployee = (id, data) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
    logAudit('employee_updated', 'employees', id, `Updated employee profile`);
    toast.success(msg('Xodim ma\'lumotlari yangilandi', 'Данные сотрудника обновлены', 'Employee updated'));
  };

  // ==========================================
  // SETTINGS
  // ==========================================
  const updateSettings = (data) => {
    setSettings((prev) => ({ ...prev, ...data }));
    logAudit('settings_updated', 'restaurants', settings.id, `Updated restaurant settings`);
    toast.success(msg('Sozlamalar saqlandi', 'Настройки сохранены', 'Restaurant settings saved'));
  };

  // ==========================================
  // REAL FINANCIAL & OPERATIONAL STATISTICS
  // ==========================================
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    const todayPayments = payments.filter((p) => p.created_at.startsWith(todayStr));
    const totalRevenueToday = todayPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const totalGrossRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const netProfit = totalGrossRevenue - totalExpenses;

    const totalOrdersCount = orders.length;
    const completedOrders = orders.filter((o) => o.status === 'completed');
    const averageOrderValue =
      completedOrders.length > 0
        ? Math.round(completedOrders.reduce((sum, o) => sum + o.total_amount, 0) / completedOrders.length)
        : 0;

    const activeTables = tables.filter((tItem) => tItem.status === 'occupied').length;
    const availableTables = tables.filter((tItem) => tItem.status === 'available').length;
    const reservedTables = tables.filter((tItem) => tItem.status === 'reserved').length;

    const outstandingCustomerDebts = debts
      .filter((d) => d.status !== 'paid')
      .reduce((sum, d) => sum + Number(d.remaining_balance || 0), 0);

    const paymentMethods = {
      cash: payments.filter((p) => p.payment_method === 'cash').reduce((sum, p) => sum + Number(p.amount || 0), 0),
      click: payments.filter((p) => p.payment_method === 'click').reduce((sum, p) => sum + Number(p.amount || 0), 0),
      card: payments.filter((p) => p.payment_method === 'card').reduce((sum, p) => sum + Number(p.amount || 0), 0),
    };

    return {
      totalRevenueToday,
      totalGrossRevenue,
      totalExpenses,
      netProfit,
      totalOrdersCount,
      activeTables,
      availableTables,
      reservedTables,
      outstandingCustomerDebts,
      totalCustomers: customers.length,
      averageOrderValue,
      paymentMethods,
    };
  }, [payments, expenses, orders, tables, debts, customers]);

  return (
    <RestaurantContext.Provider
      value={{
        // Language & Localization
        language,
        setLanguage,
        t,

        // Auth & Workspace Accounts
        authUser,
        registerAccount,
        loginAccount,
        resetAccountPassword,
        loginDemoRole,
        logout,

        // Mode (Fresh 0-State vs Demo)
        isFreshMode,
        startFresh,
        loadDemoData: resetDemoData,

        // Role
        currentRole,
        currentUser,
        switchRole,

        // Data Models
        settings,
        floors,
        tables,
        categories,
        menuItems,
        ingredients,
        customers,
        debts,
        orders,
        reservations,
        payments,
        expenses,
        employees,
        auditLogs,
        lowStockAlerts,
        stats,

        // Handlers
        addFloor,
        updateFloor,
        deleteFloor,
        addTable,
        updateTable,
        deleteTable,
        updateTableStatus,
        transferTableCustomer,
        mergeTables,
        addReservation,
        updateReservation,
        cancelReservation,
        seatReservation,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleItemAvailability,
        addCategory,
        addIngredient,
        updateIngredient,
        adjustStock,
        createOrder,
        updateOrderStatus,
        updateOrderItemStatus,
        completeOrderAndDeductStock,
        addCustomer,
        registerDebt,
        recordDebtPayment,
        processPayment,
        addExpense,
        deleteExpense,
        addEmployee,
        updateEmployee,
        updateSettings,
        resetDemoData,
        logAudit,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return context;
};
