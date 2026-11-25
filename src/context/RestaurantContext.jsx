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

export const RestaurantProvider = ({ children }) => {
  // Multilingual State: 'uz' (default), 'ru', 'en'
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('restora_lang') || 'uz';
  });

  const setLanguage = (newLang) => {
    setLanguageState(newLang);
    localStorage.setItem('restora_lang', newLang);
    const langNames = { uz: "O'zbek tili", ru: 'Русский язык', en: 'English' };
    toast.success(`Til o'zgartirildi: ${langNames[newLang]}`, {
      icon: newLang === 'uz' ? '🇺🇿' : newLang === 'ru' ? '🇷🇺' : '🇬🇧',
    });
  };

  const t = (key, fallback = '') => {
    return translations[language]?.[key] || translations['en']?.[key] || fallback || key;
  };

  // Fresh Mode (0 dan butunlay boshlash) flag
  const [isFreshMode, setIsFreshMode] = useState(() => {
    return localStorage.getItem(`${STORAGE_KEY}_isFreshMode`) === 'true';
  });

  // Load initial state from localStorage or defaults
  const loadStored = (key, fallback) => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_${key}`);
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) {
      console.warn(`Error loading ${key} from storage:`, e);
      return fallback;
    }
  };

  const [settings, setSettings] = useState(() => loadStored('settings', initialRestaurantSettings));
  const [floors, setFloors] = useState(() => loadStored('floors', initialFloors));
  const [tables, setTables] = useState(() => loadStored('tables', initialTables));
  const [categories, setCategories] = useState(() => loadStored('categories', initialCategories));
  const [menuItems, setMenuItems] = useState(() => loadStored('menuItems', initialMenuItems));
  const [ingredients, setIngredients] = useState(() => loadStored('ingredients', initialIngredients));
  const [customers, setCustomers] = useState(() => loadStored('customers', initialCustomers));
  const [debts, setDebts] = useState(() => loadStored('debts', initialDebts));
  const [orders, setOrders] = useState(() => loadStored('orders', initialOrders));
  const [reservations, setReservations] = useState(() => loadStored('reservations', initialReservations));
  const [payments, setPayments] = useState(() => loadStored('payments', initialPayments));
  const [expenses, setExpenses] = useState(() => loadStored('expenses', initialExpenses));
  const [employees, setEmployees] = useState(() => loadStored('employees', initialEmployees));
  const [auditLogs, setAuditLogs] = useState(() => loadStored('auditLogs', initialAuditLogs));

  // Current Active User & Role (owner, admin, waiter, cashier, chef)
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('restora_role') || 'owner';
  });

  const currentUser = useMemo(() => {
    const emp = employees.find((e) => e.position.toLowerCase() === currentRole.toLowerCase());
    return (
      emp || {
        id: 'usr-default',
        full_name: 'Current User',
        position: currentRole,
        role_label: currentRole.toUpperCase(),
      }
    );
  }, [currentRole, employees]);

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_settings`, JSON.stringify(settings));
      localStorage.setItem(`${STORAGE_KEY}_floors`, JSON.stringify(floors));
      localStorage.setItem(`${STORAGE_KEY}_tables`, JSON.stringify(tables));
      localStorage.setItem(`${STORAGE_KEY}_categories`, JSON.stringify(categories));
      localStorage.setItem(`${STORAGE_KEY}_menuItems`, JSON.stringify(menuItems));
      localStorage.setItem(`${STORAGE_KEY}_ingredients`, JSON.stringify(ingredients));
      localStorage.setItem(`${STORAGE_KEY}_customers`, JSON.stringify(customers));
      localStorage.setItem(`${STORAGE_KEY}_debts`, JSON.stringify(debts));
      localStorage.setItem(`${STORAGE_KEY}_orders`, JSON.stringify(orders));
      localStorage.setItem(`${STORAGE_KEY}_reservations`, JSON.stringify(reservations));
      localStorage.setItem(`${STORAGE_KEY}_payments`, JSON.stringify(payments));
      localStorage.setItem(`${STORAGE_KEY}_expenses`, JSON.stringify(expenses));
      localStorage.setItem(`${STORAGE_KEY}_employees`, JSON.stringify(employees));
      localStorage.setItem(`${STORAGE_KEY}_auditLogs`, JSON.stringify(auditLogs));
    } catch (e) {
      console.error('Error saving state to localStorage', e);
    }
  }, [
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

  // Role Switcher
  const switchRole = (role) => {
    setCurrentRole(role);
    localStorage.setItem('restora_role', role);
    toast.success(`Switched role to: ${role.toUpperCase()}`, {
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
    localStorage.setItem(`${STORAGE_KEY}_isFreshMode`, 'false');
    toast.success(t('demo_mode_active', 'Demo ma\'lumotlar tiklandi!'), {
      icon: '🍽️',
    });
  };

  // Start Completely from 0 (Fresh / Clean Slate)
  const startFresh = () => {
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
    setAuditLogs([]);
    setSettings({
      ...initialRestaurantSettings,
      name: language === 'uz' ? 'Yangi Restoran' : language === 'ru' ? 'Новый Ресторан' : 'New Restaurant',
    });
    setIsFreshMode(true);
    localStorage.setItem(`${STORAGE_KEY}_isFreshMode`, 'true');
    toast.success(t('fresh_mode_active', '0 dan toza rejim yoqildi! Hamma narsani o\'zingiz qo\'shishingiz mumkin.'), {
      icon: '✨',
      duration: 4000,
    });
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
    logAudit('floor_created', 'floors', newFloor.id, `Created new floor: ${newFloor.name}`);
    toast.success(`Floor "${newFloor.name}" added`);
    return newFloor;
  };

  const updateFloor = (id, data) => {
    setFloors((prev) => prev.map((f) => (f.id === id ? { ...f, ...data } : f)));
    logAudit('floor_updated', 'floors', id, `Updated floor ${data.name || id}`);
    toast.success('Floor updated successfully');
  };

  const deleteFloor = (id) => {
    const hasTables = tables.some((t) => t.floor_id === id);
    if (hasTables) {
      toast.error('Cannot delete floor with active tables. Move or delete tables first.');
      return false;
    }
    const floor = floors.find((f) => f.id === id);
    setFloors((prev) => prev.filter((f) => f.id !== id));
    logAudit('floor_deleted', 'floors', id, `Deleted floor: ${floor?.name}`);
    toast.success('Floor deleted');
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
    toast.success(`Table ${newTable.table_number} created`);
    return newTable;
  };

  const updateTable = (id, data) => {
    setTables((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
    logAudit('table_updated', 'restaurant_tables', id, `Updated Table details`);
    toast.success('Table updated');
  };

  const deleteTable = (id) => {
    const table = tables.find((t) => t.id === id);
    if (table?.status === 'occupied' || table?.current_order_id) {
      toast.error('Cannot delete table with active order or guests seated.');
      return false;
    }
    setTables((prev) => prev.filter((t) => t.id !== id));
    logAudit('table_deleted', 'restaurant_tables', id, `Deleted Table ${table?.table_number}`);
    toast.success('Table deleted');
    return true;
  };

  const updateTableStatus = (id, status) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updated = { ...t, status };
          if (status === 'available') {
            updated.current_customer = null;
            updated.current_order_id = null;
            updated.order_total = 0;
            updated.reservation_time = null;
          }
          return updated;
        }
        return t;
      })
    );
    logAudit('table_status_changed', 'restaurant_tables', id, `Changed table status to ${status}`);
  };

  const transferTableCustomer = (sourceTableId, targetTableId) => {
    const source = tables.find((t) => t.id === sourceTableId);
    const target = tables.find((t) => t.id === targetTableId);

    if (!source || !target) return false;
    if (target.status !== 'available') {
      toast.error(`Target table ${target.table_number} is not available!`);
      return false;
    }

    // Move order to new table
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
      prev.map((t) => {
        if (t.id === sourceTableId) {
          return {
            ...t,
            status: 'cleaning',
            current_customer: null,
            current_order_id: null,
            order_total: 0,
          };
        }
        if (t.id === targetTableId) {
          return {
            ...t,
            status: 'occupied',
            current_customer: source.current_customer,
            current_order_id: source.current_order_id,
            order_total: source.order_total,
            current_waiter_id: source.current_waiter_id,
            waiter_name: source.waiter_name,
          };
        }
        return t;
      })
    );

    logAudit(
      'table_transferred',
      'restaurant_tables',
      targetTableId,
      `Transferred guest & order from ${source.table_number} to ${target.table_number}`
    );
    toast.success(`Transferred from ${source.table_number} to ${target.table_number}`);
    return true;
  };

  const mergeTables = (primaryTableId, secondaryTableId) => {
    const primary = tables.find((t) => t.id === primaryTableId);
    const secondary = tables.find((t) => t.id === secondaryTableId);
    if (!primary || !secondary) return false;

    // Merge orders if both exist
    if (primary.current_order_id && secondary.current_order_id) {
      const order1 = orders.find((o) => o.id === primary.current_order_id);
      const order2 = orders.find((o) => o.id === secondary.current_order_id);
      if (order1 && order2) {
        const mergedItems = [...order1.items, ...order2.items];
        const calc = calculateOrderTotals(mergedItems, 0, settings.taxRate, settings.serviceChargeRate);
        setOrders((prev) =>
          prev.map((o) => {
            if (o.id === order1.id) {
              return {
                ...o,
                items: mergedItems,
                ...calc,
              };
            }
            if (o.id === order2.id) {
              return { ...o, status: 'cancelled', notes: `Merged into ${order1.order_number}` };
            }
            return o;
          })
        );
      }
    }

    // Secondary table becomes available
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === secondaryTableId) {
          return {
            ...t,
            status: 'available',
            current_customer: null,
            current_order_id: null,
            order_total: 0,
          };
        }
        return t;
      })
    );

    logAudit('table_merged', 'restaurant_tables', primaryTableId, `Merged table ${secondary.table_number} into ${primary.table_number}`);
    toast.success(`Merged Table ${secondary.table_number} into ${primary.table_number}`);
    return true;
  };

  // ==========================================
  // RESERVATIONS
  // ==========================================
  const addReservation = (reservationData) => {
    // Check for double booking conflict
    const conflict = reservations.find(
      (r) =>
        r.table_id === reservationData.table_id &&
        r.reservation_date === reservationData.reservation_date &&
        r.arrival_time === reservationData.arrival_time &&
        r.status !== 'cancelled'
    );

    if (conflict) {
      toast.error('Table is already reserved for this date and time!');
      return false;
    }

    const newRes = {
      id: `res-${Date.now()}`,
      status: 'confirmed',
      created_at: new Date().toISOString(),
      ...reservationData,
    };

    setReservations((prev) => [newRes, ...prev]);

    // Update table status if reservation is today
    const todayStr = new Date().toISOString().split('T')[0];
    if (newRes.reservation_date === todayStr && newRes.table_id) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === newRes.table_id
            ? {
                ...t,
                status: t.status === 'available' ? 'reserved' : t.status,
                current_customer: newRes.customer_name,
                reservation_time: newRes.arrival_time,
              }
            : t
        )
      );
    }

    logAudit('reservation_created', 'reservations', newRes.id, `Reservation booked for ${newRes.customer_name} at Table ${newRes.table_number}`);
    toast.success(`Reservation confirmed for ${newRes.customer_name}`);
    return newRes;
  };

  const updateReservation = (id, data) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)));
    logAudit('reservation_updated', 'reservations', id, `Updated reservation`);
    toast.success('Reservation updated');
  };

  const cancelReservation = (id, reason = 'Cancelled by guest') => {
    const res = reservations.find((r) => r.id === id);
    if (!res) return;

    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'cancelled', special_requests: `${r.special_requests || ''} [Cancelled: ${reason}]` } : r))
    );

    // Free up table if reserved
    if (res.table_id) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === res.table_id && t.status === 'reserved'
            ? { ...t, status: 'available', current_customer: null, reservation_time: null }
            : t
        )
      );
    }

    logAudit('reservation_cancelled', 'reservations', id, `Cancelled reservation for ${res.customer_name}`);
    toast.success('Reservation cancelled');
  };

  const seatReservation = (id) => {
    const res = reservations.find((r) => r.id === id);
    if (!res) return;

    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'seated' } : r)));

    if (res.table_id) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === res.table_id
            ? {
                ...t,
                status: 'occupied',
                current_customer: res.customer_name,
                current_waiter_id: currentUser.id,
                waiter_name: currentUser.full_name,
              }
            : t
        )
      );
    }

    logAudit('reservation_seated', 'reservations', id, `Guests seated for ${res.customer_name}`);
    toast.success(`${res.customer_name} seated successfully`);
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
    toast.success(`Dish "${newItem.name}" added to menu`);
    return newItem;
  };

  const updateMenuItem = (id, data) => {
    setMenuItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...data } : item)));
    logAudit('menu_item_updated', 'menu_items', id, `Updated dish`);
    toast.success('Dish updated');
  };

  const deleteMenuItem = (id) => {
    const item = menuItems.find((m) => m.id === id);
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    logAudit('menu_item_deleted', 'menu_items', id, `Removed dish "${item?.name}"`);
    toast.success('Dish removed from menu');
  };

  const toggleItemAvailability = (id) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = !item.is_available;
          logAudit('menu_item_availability', 'menu_items', id, `Dish "${item.name}" marked ${next ? 'Available' : 'Unavailable'}`);
          toast(next ? `"${item.name}" is now available` : `"${item.name}" marked out of stock`, {
            icon: next ? '✅' : '⏸️',
          });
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
    toast.success(`Category "${name}" created`);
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
    toast.success(`Ingredient "${newIng.name}" added`);
    return newIng;
  };

  const updateIngredient = (id, data) => {
    setIngredients((prev) => prev.map((ing) => (ing.id === id ? { ...ing, ...data } : ing)));
    logAudit('ingredient_updated', 'ingredients', id, `Updated ingredient`);
    toast.success('Ingredient updated');
  };

  const adjustStock = (id, quantityDelta, reason = 'Manual Restock / Purchase') => {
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
    toast.success('Stock level updated');
  };

  // Low stock alert items
  const lowStockAlerts = useMemo(() => {
    return ingredients.filter((ing) => ing.current_stock <= ing.min_stock_alert);
  }, [ingredients]);

  // ==========================================
  // POS & ORDERS
  // ==========================================
  const createOrder = ({ table_id, customer_id, customer_name, order_type = 'dine_in', items = [], discount_percent = 0 }) => {
    const table = tables.find((t) => t.id === table_id);
    const orderNum = `ORD-${Date.now().toString().slice(-4)}`;
    const calc = calculateOrderTotals(items, discount_percent, settings.taxRate, settings.serviceChargeRate);

    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: orderNum,
      table_id,
      table_number: table ? table.table_number : 'Takeaway',
      floor_name: table ? floors.find((f) => f.id === table.floor_id)?.name || 'Main' : 'Direct',
      customer_id: customer_id || null,
      customer_name: customer_name || (table?.current_customer || 'Guest'),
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

    // Update table status if dine_in
    if (table_id) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === table_id
            ? {
                ...t,
                status: 'occupied',
                current_customer: newOrder.customer_name,
                current_order_id: newOrder.id,
                order_total: newOrder.total_amount,
                current_waiter_id: currentUser.id,
                waiter_name: currentUser.full_name,
              }
            : t
        )
      );
    }

    logAudit('order_created', 'orders', newOrder.id, `Created ${newOrder.order_number} for Table ${newOrder.table_number}`);
    toast.success(`Order ${newOrder.order_number} placed!`);
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = {
            ...o,
            status: newStatus,
            items: o.items.map((it) => (it.status !== 'cancelled' ? { ...it, status: newStatus } : it)),
          };
          return updated;
        }
        return o;
      })
    );

    // If served, table enters waiting_payment
    const order = orders.find((o) => o.id === orderId);
    if (order && order.table_id) {
      if (newStatus === 'served') {
        setTables((prev) => prev.map((t) => (t.id === order.table_id ? { ...t, status: 'waiting_payment' } : t)));
      }
    }

    logAudit('order_status_updated', 'orders', orderId, `Order status changed to ${newStatus}`);
    toast.success(`Order status: ${newStatus.toUpperCase()}`);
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

  // Automated Inventory deduction upon completing order
  const completeOrderAndDeductStock = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    // Deduct ingredients according to recipes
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

    // Mark order completed & paid
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'completed', payment_status: 'paid' } : o))
    );

    // Free table up to cleaning
    if (order.table_id) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === order.table_id
            ? {
                ...t,
                status: 'cleaning',
                current_customer: null,
                current_order_id: null,
                order_total: 0,
              }
            : t
        )
      );
    }

    logAudit(
      'order_completed_and_deducted',
      'orders',
      orderId,
      `Completed Order ${order.order_number}. Ingredients automatically deducted from inventory.`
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
    toast.success(`Customer ${newCust.full_name} added`);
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
      description: description || 'Restaurant dine-in bill deferred to customer debt ledger',
      registered_by: currentUser.full_name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      payments: [],
    };

    setDebts((prev) => [newDebt, ...prev]);

    // Update customer debt balance
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer_id ? { ...c, outstanding_debt: (c.outstanding_debt || 0) + parsedAmount } : c
      )
    );

    // If order was tied, mark order payment_status as debt
    if (order_id) {
      setOrders((prev) =>
        prev.map((o) => (o.id === order_id ? { ...o, payment_status: 'debt', status: 'completed' } : o))
      );
      const order = orders.find((o) => o.id === order_id);
      if (order && order.table_id) {
        setTables((prev) =>
          prev.map((t) =>
            t.id === order.table_id
              ? { ...t, status: 'cleaning', current_customer: null, current_order_id: null, order_total: 0 }
              : t
          )
        );
      }
    }

    logAudit('debt_registered', 'customer_debts', newDebt.id, `Registered debt of ${parsedAmount} UZS for ${customer_name}`);
    toast.success(`Debt of ${parsedAmount} UZS recorded in Qarz Daftarchasi`);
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

    // Decrease customer's outstanding debt
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === debt.customer_id
          ? { ...c, outstanding_debt: Math.max(0, (c.outstanding_debt || 0) - payAmount) }
          : c
      )
    );

    // Also register in general payments
    const genPayment = {
      id: `pay-debt-${Date.now()}`,
      order_id: debt.order_id || 'debt-settle',
      order_number: 'DEBT-PAY',
      table_number: 'N/A',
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
    toast.success(`Debt payment of ${payAmount} UZS recorded!`);
    return true;
  };

  // ==========================================
  // PAYMENTS & CLICK INTEGRATION
  // ==========================================
  const processPayment = ({
    order_id,
    amount,
    payment_method, // cash, click, card, mixed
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
      order_number: order ? order.order_number : 'Direct',
      table_number: order ? order.table_number : 'N/A',
      customer_name: order ? order.customer_name : 'Guest',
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

    // Complete order and deduct inventory
    if (order_id) {
      completeOrderAndDeductStock(order_id);
    }

    logAudit(
      'payment_processed',
      'payments',
      newPayment.id,
      `Processed ${payment_method.toUpperCase()} payment of ${amount} UZS for Order ${order?.order_number}`
    );
    toast.success(`Payment of ${amount} UZS successfully completed!`);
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
    toast.success(`Expense "${newExp.expense_name}" recorded`);
    return newExp;
  };

  const deleteExpense = (id) => {
    const exp = expenses.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    logAudit('expense_deleted', 'expenses', id, `Removed expense ${exp?.expense_name}`);
    toast.success('Expense deleted');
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
    toast.success(`Employee ${newEmp.full_name} added`);
    return newEmp;
  };

  const updateEmployee = (id, data) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
    logAudit('employee_updated', 'employees', id, `Updated employee profile`);
    toast.success('Employee updated');
  };

  // ==========================================
  // SETTINGS
  // ==========================================
  const updateSettings = (data) => {
    setSettings((prev) => ({ ...prev, ...data }));
    logAudit('settings_updated', 'restaurants', settings.id, `Updated restaurant system settings`);
    toast.success('Restaurant settings saved');
  };

  // ==========================================
  // REAL FINANCIAL & OPERATIONAL STATISTICS
  // ==========================================
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    // Today's Payments / Revenue
    const todayPayments = payments.filter((p) => p.created_at.startsWith(todayStr));
    const totalRevenueToday = todayPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    // Total gross payments all-time
    const totalGrossRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    // Total expenses
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const netProfit = totalGrossRevenue - totalExpenses;

    // Total orders
    const totalOrdersCount = orders.length;
    const completedOrders = orders.filter((o) => o.status === 'completed');
    const averageOrderValue =
      completedOrders.length > 0
        ? Math.round(completedOrders.reduce((sum, o) => sum + o.total_amount, 0) / completedOrders.length)
        : 280000;

    // Tables stats
    const activeTables = tables.filter((t) => t.status === 'occupied').length;
    const availableTables = tables.filter((t) => t.status === 'available').length;
    const reservedTables = tables.filter((t) => t.status === 'reserved').length;

    // Outstanding customer debts
    const outstandingCustomerDebts = debts
      .filter((d) => d.status !== 'paid')
      .reduce((sum, d) => sum + Number(d.remaining_balance || 0), 0);

    // Payment methods breakdown
    const paymentMethods = {
      cash: payments.filter((p) => p.payment_method === 'cash').reduce((sum, p) => sum + p.amount, 0),
      click: payments.filter((p) => p.payment_method === 'click').reduce((sum, p) => sum + p.amount, 0),
      card: payments.filter((p) => p.payment_method === 'card').reduce((sum, p) => sum + p.amount, 0),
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

        // Mode (Fresh 0-State vs Demo)
        isFreshMode,
        startFresh,
        loadDemoData: resetDemoData,

        // Auth & Role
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

