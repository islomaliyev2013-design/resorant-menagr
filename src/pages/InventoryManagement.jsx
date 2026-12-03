import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS } from '../utils/formatters';
import {
  Boxes,
  Plus,
  AlertTriangle,
  ArrowDownUp,
  PackageCheck,
  TrendingDown,
  Edit2,
  Trash2,
  Search,
  ShoppingCart,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const InventoryManagement = () => {
  const {
    ingredients,
    lowStockAlerts,
    addIngredient,
    updateIngredient,
    adjustStock,
    auditLogs,
    t,
  } = useRestaurant();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, low_stock, normal

  // Restock Modal
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [restockReason, setRestockReason] = useState('');

  // Add / Edit Modal
  const [isIngModalOpen, setIsIngModalOpen] = useState(false);
  const [editingIng, setEditingIng] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [unitInput, setUnitInput] = useState('kg');
  const [currentStockInput, setCurrentStockInput] = useState('');
  const [minAlertInput, setMinAlertInput] = useState('');
  const [costInput, setCostInput] = useState('');

  // Filtered ingredients
  const filteredIngredients = ingredients.filter((ing) => {
    const matchesSearch = ing.name.toLowerCase().includes(searchQuery.toLowerCase());
    const isLow = ing.current_stock <= ing.min_stock_alert;
    if (filterType === 'low_stock') return matchesSearch && isLow;
    if (filterType === 'normal') return matchesSearch && !isLow;
    return matchesSearch;
  });

  // Total warehouse valuation
  const totalStockValuation = ingredients.reduce(
    (sum, ing) => sum + (ing.current_stock * ing.cost_per_unit || 0),
    0
  );

  const handleOpenRestock = (ing) => {
    setSelectedIngredient(ing);
    setRestockAmount('');
    setRestockReason(t('inv_default_reason'));
    setIsRestockModalOpen(true);
  };

  const handleSaveRestock = (e) => {
    e.preventDefault();
    if (!restockAmount || Number(restockAmount) <= 0) {
      toast.error(t('auth_fill_required'));
      return;
    }
    adjustStock(selectedIngredient.id, Number(restockAmount), restockReason || t('inv_default_reason'));
    setIsRestockModalOpen(false);
  };

  const handleOpenIngModal = (ing = null) => {
    if (ing) {
      setEditingIng(ing);
      setNameInput(ing.name);
      setUnitInput(ing.unit);
      setCurrentStockInput(ing.current_stock.toString());
      setMinAlertInput(ing.min_stock_alert.toString());
      setCostInput(ing.cost_per_unit.toString());
    } else {
      setEditingIng(null);
      setNameInput('');
      setUnitInput('kg');
      setCurrentStockInput('');
      setMinAlertInput('5');
      setCostInput('');
    }
    setIsIngModalOpen(true);
  };

  const handleSaveIngredient = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      toast.error(t('auth_fill_required'));
      return;
    }

    const payload = {
      name: nameInput,
      unit: unitInput,
      current_stock: Number(currentStockInput || 0),
      min_stock_alert: Number(minAlertInput || 5),
      cost_per_unit: Number(costInput || 0),
    };

    if (editingIng) {
      updateIngredient(editingIng.id, payload);
    } else {
      addIngredient(payload);
    }
    setIsIngModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_inventory', 'Ombor va xomashyolar')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('inv_auto_deduction', 'Avtomatik hisobdan chiqarish')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('inv_title', 'Ombor va mahsulotlar')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('inv_subtitle', 'Xomashyolar zaxirasi, yetkazib beruvchilardan qabul qilish va avtomatik hisobdan chiqarish')}
          </p>
        </div>

        <button
          onClick={() => handleOpenIngModal(null)}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('inv_add_material', 'Xomashyo qo\'shish')}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('inv_total_valuation', 'Ombordagi jami tovarlar qiymati')}</span>
            <Boxes className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {formatUZS(totalStockValuation)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {ingredients.length} {t('menu_title', 'mahsulotlar')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('inv_low_stock_critical', 'Kritik kam qolgan tovarlar')}</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">
            {lowStockAlerts.length}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('inv_low', 'Kam qoldi')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('inv_auto_deduction', 'Avtomatik hisobdan chiqarish')}</span>
            <PackageCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {t('online', 'Faol')}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            POS & KDS
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex bg-neutral-100 p-1 rounded-xl">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              filterType === 'all' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {t('pos_all_categories', 'Barchasi')} ({ingredients.length})
          </button>
          <button
            onClick={() => setFilterType('low_stock')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              filterType === 'low_stock' ? 'bg-amber-600 text-white shadow-sm' : 'text-amber-700 hover:bg-amber-100'
            }`}
          >
            {t('inv_low', 'Kam qolganlar')} ({lowStockAlerts.length})
          </button>
          <button
            onClick={() => setFilterType('normal')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              filterType === 'normal' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {t('inv_healthy', 'Yetarli')}
          </button>
        </div>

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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {filteredIngredients.length === 0 ? (
          <div className="p-12 text-center text-neutral-400 space-y-3">
            <Boxes className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
            <h4 className="text-sm font-bold text-neutral-700">{t('empty_inventory_title', 'Omborda xomashyolar yo\'q')}</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t('empty_inventory_desc', 'Taomlar tayyorlash uchun xomashyolar qo\'shish uchun "+ Xomashyo qo\'shish" tugmasini bosing.')}
            </p>
            <button
              onClick={() => handleOpenIngModal(null)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all mt-2"
            >
              <Plus className="w-4 h-4" />
              {t('inv_add_material', 'Xomashyo qo\'shish')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-5">{t('inv_material_name', 'Xomashyo nomi')}</th>
                  <th className="py-3 px-4">{t('inv_current_stock', 'Hozirgi qoldiq')}</th>
                  <th className="py-3 px-4">{t('inv_min_threshold', 'Minimal chegara')}</th>
                  <th className="py-3 px-4">{t('inv_unit_cost', 'Birlik narxi')}</th>
                  <th className="py-3 px-4">{t('total', 'Jami')}</th>
                  <th className="py-3 px-4">{t('inv_stock_status', 'Ombor holati')}</th>
                  <th className="py-3 px-5 text-right">{t('actions', 'Amallar')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredIngredients.map((ing) => {
                  const isLow = ing.current_stock <= ing.min_stock_alert;
                  const isOut = ing.current_stock === 0;

                  return (
                    <tr key={ing.id} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-neutral-900">{ing.name}</div>
                        <div className="text-[11px] text-neutral-400">{t('inv_unit_short')} {ing.unit}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-neutral-900">
                        {ing.current_stock} {ing.unit}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-neutral-500">
                        {ing.min_stock_alert} {ing.unit}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-neutral-600">
                        {formatUZS(ing.cost_per_unit)} / {ing.unit}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-neutral-900 font-mono">
                        {formatUZS(ing.current_stock * ing.cost_per_unit)}
                      </td>
                      <td className="py-3.5 px-4">
                        {isOut ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border bg-red-50 text-red-700 border-red-200">
                            {t('inv_out', 'Tugagan')}
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            {t('inv_low', 'Kam qoldi')}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border bg-emerald-50 text-emerald-700 border-emerald-200">
                            {t('inv_healthy', 'Yetarli')}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenRestock(ing)}
                            className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg font-bold text-[11px] shadow-sm flex items-center gap-1 transition-all"
                            title={t('inv_restock', 'Qabul qilish')}
                          >
                            <ShoppingCart className="w-3 h-3" />
                            {t('inv_restock', 'Qabul qilish')}
                          </button>
                          <button
                            onClick={() => handleOpenIngModal(ing)}
                            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-lg transition-colors"
                            title={t('edit', 'Tahrirlash')}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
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

      {/* Restock Delivery Modal */}
      {isRestockModalOpen && (
        <Modal
          isOpen={isRestockModalOpen}
          onClose={() => setIsRestockModalOpen(false)}
          title={`${t('inv_restock', 'Qabul qilish')}: ${selectedIngredient?.name}`}
          subtitle={`${t('inv_current_stock', 'Hozirgi qoldiq')}: ${selectedIngredient?.current_stock} ${selectedIngredient?.unit}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSaveRestock} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                {t('inv_current_stock', 'Hozirgi qoldiq')} ({selectedIngredient?.unit}):
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={restockAmount}
                onChange={(e) => setRestockAmount(e.target.value)}
                placeholder="15.0"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('notes', 'Izoh')}:</label>
              <input
                type="text"
                value={restockReason}
                onChange={(e) => setRestockReason(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsRestockModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel', 'Bekor qilish')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {t('confirm', 'Tasdiqlash')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add / Edit Ingredient Modal */}
      {isIngModalOpen && (
        <Modal
          isOpen={isIngModalOpen}
          onClose={() => setIsIngModalOpen(false)}
          title={editingIng ? `${t('edit', 'Tahrirlash')}: ${editingIng.name}` : t('inv_add_material', 'Xomashyo qo\'shish')}
        >
          <form onSubmit={handleSaveIngredient} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('inv_material_name', 'Xomashyo nomi')}:</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Mol go'shti (laxtak)"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('inv_unit_label')}</label>
                <select
                  value={unitInput}
                  onChange={(e) => setUnitInput(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="kg">{t('inv_unit_kg')}</option>
                  <option value="g">{t('inv_unit_g')}</option>
                  <option value="l">{t('inv_unit_l')}</option>
                  <option value="ml">{t('inv_unit_ml')}</option>
                  <option value="pcs">{t('inv_unit_pcs')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('inv_current_stock', 'Hozirgi qoldiq')}:</label>
                <input
                  type="number"
                  step="0.1"
                  value={currentStockInput}
                  onChange={(e) => setCurrentStockInput(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('inv_min_threshold', 'Minimal chegara')}:</label>
                <input
                  type="number"
                  step="0.1"
                  value={minAlertInput}
                  onChange={(e) => setMinAlertInput(e.target.value)}
                  placeholder="5"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('inv_unit_cost', 'Birlik narxi')}:</label>
                <input
                  type="number"
                  step="500"
                  value={costInput}
                  onChange={(e) => setCostInput(e.target.value)}
                  placeholder="95000"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsIngModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel', 'Bekor qilish')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {editingIng ? t('save', 'Saqlash') : t('create', 'Yaratish')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
