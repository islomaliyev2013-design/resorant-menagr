import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS } from '../utils/formatters';
import {
  UtensilsCrossed,
  Plus,
  Edit2,
  Trash2,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  Flame,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const MenuManagement = () => {
  const {
    categories,
    menuItems,
    ingredients,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleItemAvailability,
    addCategory,
    t,
    language,
  } = useRestaurant();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Add / Edit Modal
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [dishName, setDishName] = useState('');
  const [dishDescription, setDishDescription] = useState('');
  const [dishPrice, setDishPrice] = useState('');
  const [dishCategory, setDishCategory] = useState(categories[0]?.id || '');
  const [inlineCategoryName, setInlineCategoryName] = useState('');
  const [dishImage, setDishImage] = useState('');
  const [dishPrepTime, setDishPrepTime] = useState(15);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === dishCategory)) {
      setDishCategory(categories[0].id);
    } else if (categories.length === 0) {
      setDishCategory('');
    }
  }, [categories, dishCategory]);

  // New Category Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryNameInput, setCategoryNameInput] = useState('');

  const filteredDishes = menuItems.filter((dish) => {
    const matchesCat = activeCategory === 'all' || dish.category_id === activeCategory;
    const matchesSearch =
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenDishModal = (dish = null) => {
    if (dish) {
      setEditingDish(dish);
      setDishName(dish.name);
      setDishDescription(dish.description || '');
      setDishPrice(dish.price.toString());
      setDishCategory(dish.category_id);
      setDishImage(dish.image_url || '');
      setDishPrepTime(dish.prep_time_minutes || 15);
    } else {
      setEditingDish(null);
      setDishName('');
      setDishDescription('');
      setDishPrice('');
      setDishCategory(categories[0]?.id || '');
      setDishImage('');
      setDishPrepTime(15);
    }
    setIsDishModalOpen(true);
  };

  const handleSaveDish = (e) => {
    e.preventDefault();
    if (!dishName.trim() || !dishPrice) {
      toast.error(t('auth_fill_required'));
      return;
    }

    let resolvedCategoryId = dishCategory || categories[0]?.id || null;
    if (!resolvedCategoryId && inlineCategoryName.trim()) {
      const createdCat = addCategory(inlineCategoryName.trim());
      resolvedCategoryId = createdCat.id;
    }

    const dishPayload = {
      name: dishName,
      description: dishDescription,
      price: Number(dishPrice),
      category_id: resolvedCategoryId,
      image_url:
        dishImage.trim() ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80',
      prep_time_minutes: Number(dishPrepTime),
    };

    if (editingDish) {
      updateMenuItem(editingDish.id, dishPayload);
    } else {
      addMenuItem(dishPayload);
    }
    setInlineCategoryName('');
    setIsDishModalOpen(false);
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!categoryNameInput.trim()) return;
    addCategory(categoryNameInput.trim());
    setCategoryNameInput('');
    setIsCategoryModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('menu_title')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('dash_uzbekistan_pos')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('menu_title')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('menu_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-all"
          >
            <Layers className="w-4 h-4 text-neutral-600" />
            {t('menu_add_cat')}
          </button>
          <button
            onClick={() => handleOpenDishModal(null)}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            {t('menu_add_dish')}
          </button>
        </div>
      </div>

      {/* Categories & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
              activeCategory === 'all'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {t('pos_all_categories')} ({menuItems.length})
          </button>
          {categories.map((c) => {
            const count = menuItems.filter((m) => m.category_id === c.id).length;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                  activeCategory === c.id
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {c.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('pos_search_dishes')}
            className="w-full pl-9 pr-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>
      </div>

      {/* Dishes Cards Grid or Empty State */}
      {menuItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-neutral-400 space-y-2">
          <UtensilsCrossed className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
          <h4 className="text-base font-bold text-neutral-700">{t('empty_menu_title')}</h4>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">{t('empty_menu_desc')}</p>
          <button
            onClick={() => handleOpenDishModal(null)}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t('menu_add_dish')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredDishes.map((dish) => {
            const categoryObj = categories.find((c) => c.id === dish.category_id);
            return (
              <div
                key={dish.id}
                className={`bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden ${
                  dish.is_available ? 'border-neutral-200/90' : 'border-neutral-200 opacity-60'
                }`}
              >
                {/* Dish Visual Header */}
                <div>
                  <div className="h-36 w-full rounded-xl overflow-hidden relative mb-3 bg-neutral-100">
                    <img
                      src={dish.image_url}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[10px] font-bold">
                      {categoryObj?.name || t('dish_fallback')}
                    </div>
                    <div className="absolute top-2 right-2 bg-neutral-900/80 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[10px] font-mono font-bold flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-neutral-400" />
                      {dish.prep_time_minutes} {t('minutes_unit')}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-neutral-900 line-clamp-1">{dish.name}</h4>
                    </div>
                    <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>
                </div>

                {/* Price & Availability Controls */}
                <div className="mt-4 pt-3 border-t border-neutral-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 text-[10px] font-bold uppercase">{t('menu_price')}</span>
                    <span className="text-sm font-black text-red-600">{formatUZS(dish.price)}</span>
                  </div>

                  {/* Availability Toggle & CRUD actions */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => toggleItemAvailability(dish.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        dish.is_available
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-red-50 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      {dish.is_available ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {t('menu_available')}
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-red-600" />
                          {t('menu_unavailable')}
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenDishModal(dish)}
                        className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                        title={t('edit')}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`${t('delete')} "${dish.name}"?`)) {
                            deleteMenuItem(dish.id);
                          }
                        }}
                        className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title={t('delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {isDishModalOpen && (
        <Modal
          isOpen={isDishModalOpen}
          onClose={() => setIsDishModalOpen(false)}
          title={editingDish ? `${t('edit')}: "${editingDish.name}"` : t('menu_add_dish')}
        >
          <form onSubmit={handleSaveDish} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_dish_name')}</label>
              <input
                type="text"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                placeholder={
                  language === 'uz'
                    ? 'Masalan: Toshkent To\'y Oshi'
                    : language === 'ru'
                    ? 'Напр.: Ташкентский Плов'
                    : 'e.g. Signature Beef Steak'
                }
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_category')}</label>
                {categories.length === 0 ? (
                  <input
                    type="text"
                    value={inlineCategoryName}
                    onChange={(e) => setInlineCategoryName(e.target.value)}
                    placeholder={
                      language === 'uz'
                        ? 'Toifa nomi (masalan: Issiq taomlar)'
                        : language === 'ru'
                        ? 'Категория (напр. Горячее)'
                        : 'Category (e.g. Main Courses)'
                    }
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                ) : (
                  <select
                    value={dishCategory}
                    onChange={(e) => setDishCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_price')}</label>
                <input
                  type="number"
                  step="1000"
                  value={dishPrice}
                  onChange={(e) => setDishPrice(e.target.value)}
                  placeholder="e.g. 48000"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_prep_time')}</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={dishPrepTime}
                  onChange={(e) => setDishPrepTime(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_img_url')}</label>
              <input
                type="url"
                value={dishImage}
                onChange={(e) => setDishImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_description')}</label>
              <textarea
                value={dishDescription}
                onChange={(e) => setDishDescription(e.target.value)}
                placeholder={
                  language === 'uz'
                    ? 'Taom tarkibi va tayyorlash xususiyatlari...'
                    : language === 'ru'
                    ? 'Состав, специи и особенности подачи...'
                    : 'Ingredients, spices and serving details...'
                }
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDishModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {t('save')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add Category Modal */}
      {isCategoryModalOpen && (
        <Modal
          isOpen={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          title={t('menu_add_cat')}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('menu_category')}:</label>
              <input
                type="text"
                value={categoryNameInput}
                onChange={(e) => setCategoryNameInput(e.target.value)}
                placeholder={
                  language === 'uz'
                    ? 'Masalan: Ichimliklar'
                    : language === 'ru'
                    ? 'Напр.: Напитки'
                    : 'e.g. Drinks & Beverages'
                }
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                {t('create')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
