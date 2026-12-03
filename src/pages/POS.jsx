import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, calculateOrderTotals } from '../utils/formatters';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Send,
  CreditCard,
  Percent,
  Split,
  Layers,
  Grid,
  Clock,
  Sparkles,
  ShoppingBag,
  User,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  UtensilsCrossed,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { ClickPaymentModal } from '../components/payments/ClickPaymentModal';
import { ReceiptModal } from '../components/common/ReceiptModal';
import toast from 'react-hot-toast';

export const POS = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    floors,
    tables,
    categories,
    menuItems,
    customers,
    orders,
    settings,
    createOrder,
    processPayment,
    currentRole,
    t,
    language,
  } = useRestaurant();

  // Selected Floor & Table
  const tableParam = searchParams.get('tableId');
  const [selectedFloorId, setSelectedFloorId] = useState(floors[0]?.id || '');
  const [selectedTableId, setSelectedTableId] = useState(tableParam || tables[0]?.id || '');

  // Order Details
  const [orderType, setOrderType] = useState('dine_in'); // dine_in, takeaway, delivery
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [cartItems, setCartItems] = useState([]); // [{ id, name, price, quantity, special_instructions }]
  const [discountPercent, setDiscountPercent] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isItemCustomizerOpen, setIsItemCustomizerOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState(null);
  const [itemNote, setItemNote] = useState('');

  const [isSplitBillOpen, setIsSplitBillOpen] = useState(false);
  const [splitParts, setSplitParts] = useState(2);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethodChoice, setPaymentMethodChoice] = useState('cash'); // cash, click, card, mixed
  const [cashTendered, setCashTendered] = useState('');
  const [isClickModalOpen, setIsClickModalOpen] = useState(false);

  const [lastCompletedOrder, setLastCompletedOrder] = useState(null);
  const [lastPayment, setLastPayment] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Keep floor/table selections synced when restaurant starts from 0 or changes
  useEffect(() => {
    if (floors.length === 0) {
      setSelectedFloorId('');
    } else if (!floors.some((f) => f.id === selectedFloorId)) {
      setSelectedFloorId(floors[0].id);
    }
  }, [floors, selectedFloorId]);

  useEffect(() => {
    if (tables.length === 0) {
      setSelectedTableId('');
    } else if (!selectedTableId || !tables.some((tItem) => tItem.id === selectedTableId)) {
      const firstOnFloor = tables.find((tItem) => tItem.floor_id === selectedFloorId) || tables[0];
      if (firstOnFloor) setSelectedTableId(firstOnFloor.id);
    }
  }, [tables, selectedFloorId, selectedTableId]);

  // Sync selected table if URL param is given
  useEffect(() => {
    if (tableParam) {
      setSelectedTableId(tableParam);
      const tbl = tables.find((t) => t.id === tableParam);
      if (tbl) {
        setSelectedFloorId(tbl.floor_id);
        if (tbl.current_customer) setGuestName(tbl.current_customer);
        if (tbl.current_order_id) {
          const activeOrd = orders.find((o) => o.id === tbl.current_order_id);
          if (activeOrd && activeOrd.status !== 'completed' && activeOrd.status !== 'cancelled') {
            setCartItems(
              activeOrd.items.map((it) => ({
                id: it.menu_item_id,
                name: it.item_name,
                price: it.unit_price,
                quantity: it.quantity,
                special_instructions: it.special_instructions || '',
              }))
            );
          }
        }
      }
    }
  }, [tableParam, tables, orders]);

  // Selected table object
  const currentTable = tables.find((t) => t.id === selectedTableId);
  const currentFloorTables = tables.filter((t) => t.floor_id === selectedFloorId);

  // Filter menu items by category and search
  const filteredMenuItems = menuItems.filter((item) => {
    const matchesCat = activeCategory === 'all' || item.category_id === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Totals
  const { subtotal, discountAmount, taxAmount, serviceChargeAmount, totalAmount } = calculateOrderTotals(
    cartItems,
    discountPercent,
    settings.taxRate,
    settings.serviceChargeRate
  );

  // Cart operations
  const addToCart = (dish) => {
    if (!dish.is_available) {
      toast.error(`"${dish.name}" ${t('menu_unavailable')}`);
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === dish.id);
      if (existing) {
        return prev.map((item) => (item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, quantity: 1, special_instructions: '' }];
    });
    toast.success(`+ ${dish.name}`, { duration: 1200 });
  };

  const updateQuantity = (dishId, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === dishId) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeItem = (dishId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== dishId));
  };

  const openCustomizer = (item) => {
    setCustomizingItem(item);
    setItemNote(item.special_instructions || '');
    setIsItemCustomizerOpen(true);
  };

  const saveItemNote = () => {
    if (customizingItem) {
      setCartItems((prev) =>
        prev.map((it) => (it.id === customizingItem.id ? { ...it, special_instructions: itemNote } : it))
      );
    }
    setIsItemCustomizerOpen(false);
  };

  // Send to Kitchen
  const handleSendToKitchen = () => {
    if (cartItems.length === 0) {
      toast.error(t('pos_cart_empty'));
      return;
    }

    const orderData = {
      table_id: selectedTableId,
      customer_id: selectedCustomerId || null,
      customer_name: guestName || currentTable?.current_customer || 'Dine-in Guest',
      order_type: orderType,
      items: cartItems,
      discount_percent: discountPercent,
    };

    const newOrder = createOrder(orderData);
    setLastCompletedOrder(newOrder);
    toast.success(`${newOrder.order_number} ${t('pos_send_kitchen')}!`, {
      icon: '👨‍🍳',
    });
  };

  // Payment Finalization
  const handleOpenPayment = () => {
    if (cartItems.length === 0) {
      toast.error(t('pos_cart_empty'));
      return;
    }
    setIsPaymentModalOpen(true);
  };

  const handleCashCardPayment = (e) => {
    e.preventDefault();

    let targetOrder = currentTable?.current_order_id ? orders.find((o) => o.id === currentTable.current_order_id) : null;
    if (!targetOrder) {
      targetOrder = createOrder({
        table_id: selectedTableId,
        customer_id: selectedCustomerId || null,
        customer_name: guestName || currentTable?.current_customer || 'Guest',
        order_type: orderType,
        items: cartItems,
        discount_percent: discountPercent,
      });
    }

    const tendered = Number(cashTendered) || totalAmount;
    const change = Math.max(0, tendered - totalAmount);

    const paymentRecord = processPayment({
      order_id: targetOrder.id,
      amount: totalAmount,
      payment_method: paymentMethodChoice,
      cash_received: tendered,
      cash_change: change,
      notes: `Settled via POS cashier at ${currentTable?.table_number || 'Takeaway'}`,
    });

    setLastCompletedOrder(targetOrder);
    setLastPayment(paymentRecord);
    setIsPaymentModalOpen(false);
    setCartItems([]);
    setIsReceiptOpen(true);
  };

  const handleOpenClickPayment = () => {
    let targetOrder = currentTable?.current_order_id ? orders.find((o) => o.id === currentTable.current_order_id) : null;
    if (!targetOrder) {
      targetOrder = createOrder({
        table_id: selectedTableId,
        customer_id: selectedCustomerId || null,
        customer_name: guestName || currentTable?.current_customer || 'Guest',
        order_type: orderType,
        items: cartItems,
        discount_percent: discountPercent,
      });
    }
    setLastCompletedOrder(targetOrder);
    setIsPaymentModalOpen(false);
    setIsClickModalOpen(true);
  };

  const handleClickSuccess = (paymentRecord) => {
    setLastPayment(paymentRecord);
    setCartItems([]);
    setIsClickModalOpen(false);
    setIsReceiptOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Top Configuration Bar: Floor, Table & Guest */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Order Type */}
          <div className="flex bg-neutral-100 p-1 rounded-xl">
            {['dine_in', 'takeaway', 'delivery'].map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`px-3 py-1.5 rounded-lg font-semibold uppercase text-[10px] transition-all ${
                  orderType === type ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {t(`pos_${type}`) || type}
              </button>
            ))}
          </div>

          {/* Floor Selector */}
          {floors.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-semibold uppercase text-[10px]">
                {language === 'uz' ? 'Qavat:' : language === 'ru' ? 'Этаж:' : 'Floor:'}
              </span>
              <select
                value={selectedFloorId}
                onChange={(e) => {
                  setSelectedFloorId(e.target.value);
                  const firstTableOnFloor = tables.find((tbl) => tbl.floor_id === e.target.value);
                  if (firstTableOnFloor) setSelectedTableId(firstTableOnFloor.id);
                }}
                className="px-2.5 py-1.5 bg-neutral-100 border border-neutral-200 rounded-xl font-bold text-neutral-800 focus:ring-2 focus:ring-red-500 outline-none"
              >
                {floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Table Selector */}
          {currentFloorTables.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-semibold uppercase text-[10px]">{t('pos_table')}</span>
              <select
                value={selectedTableId}
                onChange={(e) => {
                  setSelectedTableId(e.target.value);
                  const tbl = tables.find((item) => item.id === e.target.value);
                  if (tbl?.current_customer) setGuestName(tbl.current_customer);
                }}
                className="px-2.5 py-1.5 bg-neutral-100 border border-neutral-200 rounded-xl font-bold text-neutral-800 focus:ring-2 focus:ring-red-500 outline-none"
              >
                {currentFloorTables.map((tbl) => (
                  <option key={tbl.id} value={tbl.id}>
                    {tbl.table_number} ({tbl.capacity}p)
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <Link
              to="/tables"
              className="text-red-600 font-bold hover:underline text-[11px] flex items-center gap-1"
            >
              <Grid className="w-3.5 h-3.5" />
              + {t('floor_table_add')}
            </Link>
          )}

          {/* Guest Name input */}
          <div className="flex items-center gap-1.5">
            <span className="text-neutral-400 font-semibold uppercase text-[10px]">{t('pos_guest')}</span>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder={language === 'uz' ? 'Mijoz ismi' : language === 'ru' ? 'Имя гостя' : 'Guest name'}
              className="px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl font-medium text-neutral-800 w-36 focus:w-48 transition-all focus:ring-2 focus:ring-red-500 outline-none"
            />
          </div>
        </div>

        {/* Table Status Indicator */}
        {currentTable && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-neutral-500">
              {t('status')}:{' '}
              <strong className="uppercase text-neutral-900">
                {t(`table_status_${currentTable.status === 'waiting_payment' ? 'waiting' : currentTable.status}`, currentTable.status)}
              </strong>
            </span>
            <button
              onClick={() => navigate('/tables')}
              className="text-[11px] text-red-600 hover:underline font-bold flex items-center gap-1"
            >
              <Grid className="w-3.5 h-3.5" />
              {t('table_manage')}
            </button>
          </div>
        )}
      </div>

      {/* Main POS Interface (Menu Left, Cart Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Category Filter, Search & Dish Grid (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Categories Horizontal Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                activeCategory === 'all'
                  ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              {t('pos_all_categories')} ({menuItems.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                  activeCategory === cat.id
                    ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('pos_search_dishes')}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none shadow-sm"
            />
          </div>

          {/* Dish Cards Grid or Empty State */}
          {menuItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-neutral-400 space-y-2">
              <UtensilsCrossed className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
              <h4 className="text-base font-bold text-neutral-700">{t('empty_menu_title')}</h4>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">{t('empty_menu_desc')}</p>
              <Link
                to="/menu"
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                {t('menu_add_dish')}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredMenuItems.map((dish) => {
                const inCart = cartItems.find((it) => it.id === dish.id);
                return (
                  <div
                    key={dish.id}
                    onClick={() => addToCart(dish)}
                    className={`bg-white rounded-2xl border p-3 cursor-pointer shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative overflow-hidden ${
                      !dish.is_available
                        ? 'opacity-50 grayscale pointer-events-none'
                        : inCart
                        ? 'border-red-400 ring-2 ring-red-50'
                        : 'border-neutral-200 hover:border-red-300'
                    }`}
                  >
                    {/* Dish Thumbnail */}
                    <div className="h-28 w-full rounded-xl overflow-hidden relative mb-2 bg-neutral-100">
                      <img
                        src={dish.image_url}
                        alt={dish.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-1.5 right-1.5 bg-neutral-900/80 backdrop-blur-sm text-white px-2 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 text-neutral-400" />
                        {dish.prep_time_minutes || 15}m
                      </div>
                      {inCart && (
                        <div className="absolute bottom-1.5 left-1.5 bg-red-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shadow-md">
                          {inCart.quantity}
                        </div>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h4 className="text-xs font-bold text-neutral-900 line-clamp-1 group-hover:text-red-600 transition-colors">
                        {dish.name}
                      </h4>
                      <p className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5">
                        {dish.description}
                      </p>
                    </div>

                    {/* Price & Add Indicator */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-100">
                      <span className="text-xs font-black text-neutral-900">{formatUZS(dish.price)}</span>
                      <div className="w-6 h-6 rounded-lg bg-red-50 text-red-600 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Order Cart & Checkout Controls (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-neutral-200/80 shadow-sm p-5 flex flex-col justify-between h-[calc(100vh-14rem)] sticky top-20">
          {/* Cart Header */}
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-neutral-900">
                  {currentTable ? `${currentTable.table_number}` : t('direct_order')}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-bold uppercase">
                  {t(`pos_${orderType}`) || orderType}
                </span>
              </div>
              <span className="text-[11px] text-neutral-400">
                {t('pos_guest')}: {guestName || currentTable?.current_customer || t('none')}
              </span>
            </div>

            {cartItems.length > 0 && (
              <button
                onClick={() => setCartItems([])}
                className="text-[11px] text-neutral-400 hover:text-red-600 font-semibold"
              >
                {t('pos_clear_cart')}
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1 divide-y divide-neutral-100">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 py-12">
                <ShoppingBag className="w-10 h-10 text-neutral-200 mb-2 stroke-1" />
                <p className="text-xs font-bold text-neutral-600">{t('pos_cart_empty')}</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  {t('pos_cart_empty_sub')}
                </p>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item.id} className="pt-2 first:pt-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-neutral-900 truncate">{item.name}</div>
                      <div className="text-[11px] text-neutral-400">{formatUZS(item.price)}</div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-5 h-5 rounded-lg bg-white flex items-center justify-center hover:bg-neutral-200 transition-colors shadow-xs"
                      >
                        <Minus className="w-3 h-3 text-neutral-700" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-neutral-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-5 h-5 rounded-lg bg-white flex items-center justify-center hover:bg-neutral-200 transition-colors shadow-xs"
                      >
                        <Plus className="w-3 h-3 text-neutral-700" />
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right w-20">
                      <span className="text-xs font-bold text-neutral-900">
                        {formatUZS(item.price * item.quantity)}
                      </span>
                    </div>

                    {/* Delete */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-neutral-300 hover:text-red-600 transition-colors"
                      title={t('delete')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Special Instruction Note */}
                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    <button
                      onClick={() => openCustomizer(item)}
                      className="flex items-center gap-1 text-neutral-400 hover:text-neutral-700 italic"
                    >
                      <MessageSquare className="w-3 h-3" />
                      {item.special_instructions ? (
                        <span className="text-amber-700 font-medium">"{item.special_instructions}"</span>
                      ) : (
                        <span>+ {t('notes')}</span>
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Calculation Breakdown & Action Buttons */}
          <div className="border-t border-neutral-100 pt-3 space-y-2 text-xs">
            {/* Discount Selector */}
            <div className="flex items-center justify-between text-neutral-600">
              <span className="flex items-center gap-1 text-[11px]">
                <Percent className="w-3 h-3 text-neutral-400" />
                {t('pos_discount')}
              </span>
              <div className="flex items-center gap-1">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => setDiscountPercent(pct)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      discountPercent === pct
                        ? 'bg-red-600 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between text-neutral-500 text-[11px]">
              <span>{t('pos_subtotal')}</span>
              <span>{formatUZS(subtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold text-[11px]">
                <span>{t('pos_discount')} ({discountPercent}%):</span>
                <span>-{formatUZS(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-neutral-500 text-[11px]">
              <span>{t('pos_tax')}</span>
              <span>{formatUZS(taxAmount)}</span>
            </div>

            <div className="flex justify-between text-neutral-500 text-[11px]">
              <span>{t('pos_service')}</span>
              <span>{formatUZS(serviceChargeAmount)}</span>
            </div>

            <div className="flex justify-between text-base font-extrabold text-neutral-900 pt-1.5 border-t border-neutral-200">
              <span>{t('pos_total_due')}</span>
              <span className="text-red-600">{formatUZS(totalAmount)}</span>
            </div>

            {/* Split Bill Button */}
            <button
              onClick={() => setIsSplitBillOpen(true)}
              className="w-full py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              <Split className="w-3.5 h-3.5 text-neutral-500" />
              {t('pos_split_bill')}
            </button>

            {/* Primary Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={handleSendToKitchen}
                className="py-3 px-3 bg-neutral-900 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
              >
                <Send className="w-4 h-4 text-neutral-300" />
                {t('pos_send_kitchen')}
              </button>

              <button
                onClick={handleOpenPayment}
                className="py-3 px-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-red-500/20 transition-all"
              >
                <CreditCard className="w-4 h-4" />
                {t('pos_checkout')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Special Instruction Modal */}
      {isItemCustomizerOpen && (
        <Modal
          isOpen={isItemCustomizerOpen}
          onClose={() => setIsItemCustomizerOpen(false)}
          title={`${t('pos_note_placeholder')}: ${customizingItem?.name}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <textarea
              value={itemNote}
              onChange={(e) => setItemNote(e.target.value)}
              placeholder={t('pos_note_placeholder')}
              className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
              rows={3}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsItemCustomizerOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                onClick={saveItemNote}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                {t('pos_save_note')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Split Bill Modal */}
      {isSplitBillOpen && (
        <Modal
          isOpen={isSplitBillOpen}
          onClose={() => setIsSplitBillOpen(false)}
          title={t('pos_split_bill')}
          subtitle={t('pos_total_due') + ' ' + formatUZS(totalAmount)}
          maxWidth="max-w-md"
        >
          <div className="space-y-5 text-center">
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
              <span className="text-xs text-neutral-500">{t('pos_total_due')}:</span>
              <div className="text-2xl font-black text-neutral-900">{formatUZS(totalAmount)}</div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-2">
                {t('pos_split_guests')}
              </label>
              <div className="flex items-center justify-center gap-2">
                {[2, 3, 4, 5, 6].map((num) => (
                  <button
                    key={num}
                    onClick={() => setSplitParts(num)}
                    className={`w-10 h-10 rounded-xl text-sm font-bold border transition-all ${
                      splitParts === num
                        ? 'bg-red-600 text-white border-red-600 shadow-sm'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-red-50 rounded-xl border border-red-200">
              <span className="text-xs font-bold text-red-600 uppercase">{t('pos_split_per_person')}:</span>
              <div className="text-2xl font-extrabold text-red-700 mt-1">
                {formatUZS(Math.ceil(totalAmount / splitParts))}
              </div>
            </div>

            <button
              onClick={() => {
                toast.success(`${formatUZS(Math.ceil(totalAmount / splitParts))} / ${t('guest_suffix')}`);
                setIsSplitBillOpen(false);
              }}
              className="w-full py-2.5 bg-neutral-900 text-white font-bold rounded-xl text-xs"
            >
              {t('close')}
            </button>
          </div>
        </Modal>
      )}

      {/* Main Payment Checkout Modal */}
      {isPaymentModalOpen && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          title={t('pos_checkout')}
          subtitle={`${t('pos_total_due')} ${formatUZS(totalAmount)}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-5">
            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethodChoice('cash')}
                className={`py-3 px-3 rounded-xl border text-center transition-all ${
                  paymentMethodChoice === 'cash'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold ring-2 ring-emerald-100'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span className="block text-lg mb-1">💵</span>
                <span className="text-xs font-bold">{t('pay_cash_tendered')}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethodChoice('click')}
                className={`py-3 px-3 rounded-xl border text-center transition-all ${
                  paymentMethodChoice === 'click'
                    ? 'border-blue-500 bg-blue-50 text-blue-800 font-bold ring-2 ring-blue-100'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span className="block text-lg mb-1">📱</span>
                <span className="text-xs font-bold">Click</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethodChoice('card')}
                className={`py-3 px-3 rounded-xl border text-center transition-all ${
                  paymentMethodChoice === 'card'
                    ? 'border-purple-500 bg-purple-50 text-purple-800 font-bold ring-2 ring-purple-100'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span className="block text-lg mb-1">💳</span>
                <span className="text-xs font-bold">{t('pay_card_pos')}</span>
              </button>
            </div>

            {/* Click Gateway Option */}
            {paymentMethodChoice === 'click' ? (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3 text-center">
                <p className="text-xs text-blue-900 font-medium">
                  {language === 'uz' ? 'Click Evolution orqali QR-kod, hisob-faktura yoki USSD bilan to\'lash' : language === 'ru' ? 'Оплата через Click Evolution с помощью QR-кода или инвойса' : 'Pay via Click Evolution with QR code, Push invoice or USSD'}
                </p>
                <button
                  onClick={handleOpenClickPayment}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  Click ({formatUZS(totalAmount)})
                </button>
              </div>
            ) : (
              /* Cash / Card Form */
              <form onSubmit={handleCashCardPayment} className="space-y-4">
                {paymentMethodChoice === 'cash' && (
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      {t('pay_cash_tendered')} (UZS):
                    </label>
                    <input
                      type="number"
                      step="1000"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      placeholder={totalAmount.toString()}
                      className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                    />
                    {Number(cashTendered) > totalAmount && (
                      <div className="mt-2 p-2 bg-emerald-50 rounded-lg text-xs font-bold text-emerald-800 flex justify-between">
                        <span>{language === 'uz' ? 'Qaytim:' : language === 'ru' ? 'Сдача:' : 'Change:'}</span>
                        <span>{formatUZS(Number(cashTendered) - totalAmount)}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(false)}
                    className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
                  >
                    {t('confirm')} ({formatUZS(totalAmount)})
                  </button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}

      {/* Click Dedicated Modal */}
      {isClickModalOpen && (
        <ClickPaymentModal
          isOpen={isClickModalOpen}
          onClose={() => setIsClickModalOpen(false)}
          order={lastCompletedOrder || { id: 'ord-gen', order_number: 'ORD-999', total_amount: totalAmount }}
          onPaymentSuccess={handleClickSuccess}
        />
      )}

      {/* Printed Receipt Modal */}
      {isReceiptOpen && (
        <ReceiptModal
          isOpen={isReceiptOpen}
          onClose={() => setIsReceiptOpen(false)}
          order={lastCompletedOrder}
          payment={lastPayment}
        />
      )}
    </div>
  );
};
