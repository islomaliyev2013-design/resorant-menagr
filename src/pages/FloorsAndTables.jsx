import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, getStatusBadgeStyle } from '../utils/formatters';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Users,
  Utensils,
  ArrowRightLeft,
  Merge,
  Sparkles,
  ShoppingBag,
  Clock,
  UserCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const FloorsAndTables = () => {
  const {
    floors,
    tables,
    employees,
    addFloor,
    updateFloor,
    deleteFloor,
    addTable,
    updateTable,
    deleteTable,
    updateTableStatus,
    transferTableCustomer,
    mergeTables,
    t,
    language,
  } = useRestaurant();

  const navigate = useNavigate();

  // Selected Floor State
  const [activeFloorId, setActiveFloorId] = useState(floors[0]?.id || '');
  useEffect(() => {
    if (floors.length === 0) {
      setActiveFloorId('');
    } else if (!floors.some((f) => f.id === activeFloorId)) {
      setActiveFloorId(floors[0].id);
    }
  }, [floors, activeFloorId]);
  const activeFloor = floors.find((f) => f.id === activeFloorId) || floors[0];

  // Modals
  const [isFloorModalOpen, setIsFloorModalOpen] = useState(false);
  const [editingFloor, setEditingFloor] = useState(null);
  const [floorNameInput, setFloorNameInput] = useState('');
  const [floorDescInput, setFloorDescInput] = useState('');

  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [tableNumberInput, setTableNumberInput] = useState('');
  const [tableCapacityInput, setTableCapacityInput] = useState(4);
  const [tableShapeInput, setTableShapeInput] = useState('rectangle');

  // Selected Table for Detail Modal
  const [selectedTable, setSelectedTable] = useState(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [targetTransferTableId, setTargetTransferTableId] = useState('');
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [targetMergeTableId, setTargetMergeTableId] = useState('');

  const floorTables = activeFloor ? tables.filter((t) => t.floor_id === activeFloor.id) : [];
  const waiters = employees.filter((e) => e.position.toLowerCase() === 'waiter' || e.position.toLowerCase() === 'administrator');

  // Floor Stats
  const floorAvailable = floorTables.filter((t) => t.status === 'available').length;
  const floorOccupied = floorTables.filter((t) => t.status === 'occupied').length;
  const floorReserved = floorTables.filter((t) => t.status === 'reserved').length;
  const floorWaiting = floorTables.filter((t) => t.status === 'waiting_payment').length;
  const floorCleaning = floorTables.filter((t) => t.status === 'cleaning').length;

  const getStatusLabel = (status) => {
    switch (status) {
      case 'available': return t('table_status_available');
      case 'occupied': return t('table_status_occupied');
      case 'reserved': return t('table_status_reserved');
      case 'waiting_payment': return t('table_status_waiting');
      case 'cleaning': return t('table_status_cleaning');
      default: return status;
    }
  };

  // Floor CRUD handlers
  const handleOpenFloorModal = (floor = null) => {
    if (floor) {
      setEditingFloor(floor);
      setFloorNameInput(floor.name);
      setFloorDescInput(floor.description || '');
    } else {
      setEditingFloor(null);
      setFloorNameInput('');
      setFloorDescInput('');
    }
    setIsFloorModalOpen(true);
  };

  const handleSaveFloor = (e) => {
    e.preventDefault();
    if (!floorNameInput.trim()) {
      toast.error(t('auth_fill_required'));
      return;
    }
    if (editingFloor) {
      updateFloor(editingFloor.id, { name: floorNameInput, description: floorDescInput });
    } else {
      const created = addFloor({ name: floorNameInput, description: floorDescInput });
      setActiveFloorId(created.id);
    }
    setIsFloorModalOpen(false);
  };

  const handleDeleteFloor = (id) => {
    if (confirm(language === 'uz' ? 'Haqiqatan ham bu qavatni o\'chirmoqchimisiz?' : language === 'ru' ? 'Вы уверены, что хотите удалить этот зал?' : 'Are you sure you want to delete this floor?')) {
      const success = deleteFloor(id);
      if (success) {
        const remaining = floors.filter((f) => f.id !== id);
        if (remaining.length > 0) setActiveFloorId(remaining[0].id);
      }
    }
  };

  // Table CRUD handlers
  const handleOpenTableModal = (table = null) => {
    if (!activeFloor) {
      toast.error(language === 'uz' ? 'Avval qavat qo\'shing!' : language === 'ru' ? 'Сначала создайте зал!' : 'Add a floor first!');
      return;
    }
    if (table) {
      setEditingTable(table);
      setTableNumberInput(table.table_number);
      setTableCapacityInput(table.capacity);
      setTableShapeInput(table.shape || 'rectangle');
    } else {
      setEditingTable(null);
      setTableNumberInput(`T-${floorTables.length + 1 < 10 ? '0' : ''}${floorTables.length + 1}`);
      setTableCapacityInput(4);
      setTableShapeInput('rectangle');
    }
    setIsTableModalOpen(true);
  };

  const handleSaveTable = (e) => {
    e.preventDefault();
    if (!tableNumberInput.trim()) {
      toast.error(t('auth_fill_required'));
      return;
    }
    if (editingTable) {
      updateTable(editingTable.id, {
        table_number: tableNumberInput,
        capacity: Number(tableCapacityInput),
        shape: tableShapeInput,
      });
      if (selectedTable?.id === editingTable.id) {
        setSelectedTable((prev) => ({
          ...prev,
          table_number: tableNumberInput,
          capacity: Number(tableCapacityInput),
          shape: tableShapeInput,
        }));
      }
    } else {
      addTable({
        floor_id: activeFloor.id,
        table_number: tableNumberInput,
        capacity: Number(tableCapacityInput),
        shape: tableShapeInput,
      });
    }
    setIsTableModalOpen(false);
  };

  const handleAssignWaiter = (tableId, waiterId) => {
    const waiter = waiters.find((w) => w.id === waiterId);
    updateTable(tableId, {
      current_waiter_id: waiterId || null,
      waiter_name: waiter ? waiter.full_name : null,
    });
    if (selectedTable?.id === tableId) {
      setSelectedTable((prev) => ({
        ...prev,
        current_waiter_id: waiterId || null,
        waiter_name: waiter ? waiter.full_name : null,
      }));
    }
  };

  const handleTransferSubmit = (e) => {
    e.preventDefault();
    if (!targetTransferTableId) {
      toast.error(t('auth_fill_required'));
      return;
    }
    transferTableCustomer(selectedTable.id, targetTransferTableId);
    setIsTransferModalOpen(false);
    setSelectedTable(null);
  };

  const handleMergeSubmit = (e) => {
    e.preventDefault();
    if (!targetMergeTableId) {
      toast.error(t('auth_fill_required'));
      return;
    }
    mergeTables(selectedTable.id, targetMergeTableId);
    setIsMergeModalOpen(false);
    setSelectedTable(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Floor Switcher Bar */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {t('floor_title')}
              </span>
              <span className="text-xs text-neutral-400">|</span>
              <span className="text-xs text-neutral-500 font-medium">{t('dash_uzbekistan_pos')}</span>
            </div>
            <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
              {t('floor_title')}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {t('floor_subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenFloorModal(null)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-all"
            >
              <Plus className="w-4 h-4 text-neutral-600" />
              {t('floor_add')}
            </button>
            <button
              onClick={() => handleOpenTableModal(null)}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              {t('floor_table_add')}
            </button>
          </div>
        </div>

        {/* Floor Tabs or Empty State */}
        {floors.length === 0 ? (
          <div className="p-8 text-center bg-neutral-50 rounded-xl border border-dashed border-neutral-300 space-y-2">
            <Layers className="w-10 h-10 text-neutral-400 mx-auto stroke-1" />
            <h3 className="text-sm font-bold text-neutral-800">{t('empty_floors_title')}</h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">{t('empty_floors_desc')}</p>
            <button
              onClick={() => handleOpenFloorModal(null)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              {t('floor_add')}
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
              {floors.map((fl) => {
                const isActive = fl.id === activeFloor?.id;
                const tableCount = tables.filter((t) => t.floor_id === fl.id).length;
                return (
                  <div
                    key={fl.id}
                    className={`group flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      isActive
                        ? 'bg-neutral-900 text-white shadow-sm'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-900'
                    }`}
                    onClick={() => setActiveFloorId(fl.id)}
                  >
                    <Layers className={`w-3.5 h-3.5 ${isActive ? 'text-red-500' : 'text-neutral-400'}`} />
                    <span>{fl.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {tableCount} {t('tables_count_word')}
                    </span>
                    {isActive && (
                      <div className="flex items-center gap-1 ml-1 pl-1 border-l border-neutral-700">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenFloorModal(fl);
                          }}
                          className="p-1 hover:text-red-400 transition-colors"
                          title={t('floor_edit')}
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFloor(fl.id);
                          }}
                          className="p-1 hover:text-red-400 transition-colors"
                          title={t('floor_delete')}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Floor Description & Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs border-t border-neutral-100">
              <p className="text-neutral-500 italic text-[11px]">
                {activeFloor?.description || t('floor_subtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> {t('table_status_available')} ({floorAvailable})
                </span>
                <span className="flex items-center gap-1.5 text-amber-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> {t('table_status_occupied')} ({floorOccupied})
                </span>
                <span className="flex items-center gap-1.5 text-blue-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> {t('table_status_reserved')} ({floorReserved})
                </span>
                <span className="flex items-center gap-1.5 text-purple-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> {t('table_status_waiting')} ({floorWaiting})
                </span>
                <span className="flex items-center gap-1.5 text-red-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> {t('table_status_cleaning')} ({floorCleaning})
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Visual Table Grid or Empty State */}
      {floors.length > 0 && floorTables.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-neutral-400 space-y-2">
          <Grid className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
          <h4 className="text-base font-bold text-neutral-700">{t('empty_tables_title')}</h4>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">{t('empty_tables_desc')}</p>
          <button
            onClick={() => handleOpenTableModal(null)}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t('floor_table_add')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {floorTables.map((table) => {
            const isOccupied = table.status === 'occupied';
            const isWaiting = table.status === 'waiting_payment';
            const isReserved = table.status === 'reserved';
            const isCleaning = table.status === 'cleaning';

            return (
              <div
                key={table.id}
                onClick={() => setSelectedTable(table)}
                className={`bg-white rounded-2xl border-2 p-5 cursor-pointer shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between group ${
                  isOccupied
                    ? 'border-amber-300 hover:border-amber-400 ring-2 ring-amber-50'
                    : isWaiting
                    ? 'border-purple-300 hover:border-purple-400 ring-2 ring-purple-50'
                    : isReserved
                    ? 'border-blue-300 hover:border-blue-400'
                    : isCleaning
                    ? 'border-red-200 hover:border-red-300 opacity-80'
                    : 'border-neutral-200 hover:border-emerald-300 hover:ring-2 hover:ring-emerald-50'
                }`}
              >
                {/* Top Row: Table Number & Status Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center font-mono ${
                        isOccupied
                          ? 'bg-amber-100 text-amber-800'
                          : isWaiting
                          ? 'bg-purple-100 text-purple-800'
                          : isReserved
                          ? 'bg-blue-100 text-blue-800'
                          : isCleaning
                          ? 'bg-red-100 text-red-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {table.table_number}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block">
                        {t(`table_shape_${table.shape}`) || table.shape}
                      </span>
                      <span className="text-xs font-bold text-neutral-700 flex items-center gap-1">
                        <Users className="w-3 h-3 text-neutral-400" />
                        {table.capacity} {t('table_seats')}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${getStatusBadgeStyle(
                      table.status
                    )}`}
                  >
                    {getStatusLabel(table.status)}
                  </span>
                </div>

                {/* Middle Content */}
                <div className="my-4 py-3 border-y border-neutral-100 space-y-1.5 text-xs">
                  {table.current_customer ? (
                    <div>
                      <span className="text-[10px] text-neutral-400 uppercase font-semibold">{t('table_current_guest')}:</span>
                      <div className="font-bold text-neutral-900 truncate">{table.current_customer}</div>
                    </div>
                  ) : (
                    <div className="text-neutral-400 italic text-[11px]">{t('table_status_available')}</div>
                  )}

                  {table.waiter_name ? (
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500">
                      <UserCheck className="w-3 h-3 text-neutral-400" />
                      <span>{table.waiter_name}</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-neutral-400">{t('none')}</div>
                  )}

                  {table.order_total > 0 && (
                    <div className="pt-1.5 flex justify-between items-center text-xs">
                      <span className="text-neutral-400">{t('table_current_bill')}:</span>
                      <span className="font-black text-red-600">{formatUZS(table.order_total)}</span>
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center gap-2">
                  {table.status === 'available' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/pos?tableId=${table.id}`);
                      }}
                      className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {t('table_open_order')}
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTable(table);
                      }}
                      className="flex-1 py-2 px-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all text-center"
                    >
                      {t('table_manage')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Table Details Modal */}
      {selectedTable && activeFloor && (
        <Modal
          isOpen={Boolean(selectedTable)}
          onClose={() => setSelectedTable(null)}
          title={`${t('table_manage')}: ${selectedTable.table_number}`}
          subtitle={`${activeFloor.name} • ${selectedTable.capacity} ${t('table_seats')}`}
        >
          <div className="space-y-5">
            {/* Table Quick Summary */}
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div>
                <span className="text-neutral-400 uppercase text-[10px] font-bold">{t('status')}</span>
                <div className="font-extrabold uppercase mt-0.5 text-neutral-900">{getStatusLabel(selectedTable.status)}</div>
              </div>
              <div>
                <span className="text-neutral-400 uppercase text-[10px] font-bold">{t('table_current_guest')}</span>
                <div className="font-bold mt-0.5 text-neutral-900 truncate">
                  {selectedTable.current_customer || t('none')}
                </div>
              </div>
              <div>
                <span className="text-neutral-400 uppercase text-[10px] font-bold">{t('table_current_bill')}</span>
                <div className="font-bold mt-0.5 text-neutral-900">
                  {selectedTable.order_total ? formatUZS(selectedTable.order_total) : t('none')}
                </div>
              </div>
              <div>
                <span className="text-neutral-400 uppercase text-[10px] font-bold">{t('role_waiter')}</span>
                <div className="font-bold mt-0.5 text-neutral-900">
                  {selectedTable.waiter_name || t('none')}
                </div>
              </div>
            </div>

            {/* Change Status Fast Buttons */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-2">{t('status')}:</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {['available', 'occupied', 'reserved', 'waiting_payment', 'cleaning'].map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      updateTableStatus(selectedTable.id, st);
                      setSelectedTable((prev) => ({ ...prev, status: st }));
                    }}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border capitalize transition-all ${
                      selectedTable.status === st
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {getStatusLabel(st)}
                  </button>
                ))}
              </div>
            </div>

            {/* Waiter Assignment Dropdown */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                {t('table_assign_waiter')}:
              </label>
              <select
                value={selectedTable.current_waiter_id || ''}
                onChange={(e) => handleAssignWaiter(selectedTable.id, e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-red-500 outline-none"
              >
                <option value="">-- {t('none')} --</option>
                {waiters.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.full_name} ({w.position})
                  </option>
                ))}
              </select>
            </div>

            {/* Advanced Actions (POS, Transfer, Merge) */}
            <div className="pt-2 border-t border-neutral-100 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setSelectedTable(null);
                  navigate(`/pos?tableId=${selectedTable.id}`);
                }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                {t('table_open_order')}
              </button>

              <button
                onClick={() => setIsTransferModalOpen(true)}
                className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                title={t('table_transfer')}
              >
                <ArrowRightLeft className="w-4 h-4" />
                {t('table_transfer')}
              </button>

              <button
                onClick={() => setIsMergeModalOpen(true)}
                className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                title={t('table_merge')}
              >
                <Merge className="w-4 h-4" />
                {t('table_merge')}
              </button>

              <button
                onClick={() => {
                  handleOpenTableModal(selectedTable);
                }}
                className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors"
                title={t('edit')}
              >
                <Edit2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (confirm(`${t('delete')} ${selectedTable.table_number}?`)) {
                    if (deleteTable(selectedTable.id)) {
                      setSelectedTable(null);
                    }
                  }
                }}
                className="py-2.5 px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-colors"
                title={t('delete')}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Transfer Table Modal */}
      {isTransferModalOpen && (
        <Modal
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
          title={`${t('table_transfer')}: ${selectedTable?.table_number}`}
        >
          <form onSubmit={handleTransferSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                {t('table_number')}:
              </label>
              <select
                value={targetTransferTableId}
                onChange={(e) => setTargetTransferTableId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-red-500 outline-none"
                required
              >
                <option value="">-- {t('table_number')} --</option>
                {tables
                  .filter((tItem) => tItem.id !== selectedTable?.id && tItem.status === 'available')
                  .map((tItem) => {
                    const floorObj = floors.find((f) => f.id === tItem.floor_id);
                    return (
                      <option key={tItem.id} value={tItem.id}>
                        {tItem.table_number} ({floorObj?.name || 'Floor'} - {tItem.capacity} {t('table_seats')})
                      </option>
                    );
                  })}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                {t('confirm')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Merge Tables Modal */}
      {isMergeModalOpen && (
        <Modal
          isOpen={isMergeModalOpen}
          onClose={() => setIsMergeModalOpen(false)}
          title={`${t('table_merge')} -> ${selectedTable?.table_number}`}
        >
          <form onSubmit={handleMergeSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                {t('table_number')}:
              </label>
              <select
                value={targetMergeTableId}
                onChange={(e) => setTargetMergeTableId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-red-500 outline-none"
                required
              >
                <option value="">-- {t('table_number')} --</option>
                {tables
                  .filter((tItem) => tItem.id !== selectedTable?.id)
                  .map((tItem) => (
                    <option key={tItem.id} value={tItem.id}>
                      {tItem.table_number} ({getStatusLabel(tItem.status)} - {tItem.current_customer || t('none')})
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsMergeModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                {t('confirm')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add / Edit Floor Modal */}
      {isFloorModalOpen && (
        <Modal
          isOpen={isFloorModalOpen}
          onClose={() => setIsFloorModalOpen(false)}
          title={editingFloor ? t('floor_edit') : t('floor_add')}
        >
          <form onSubmit={handleSaveFloor} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                {language === 'uz' ? 'Qavat/Zal nomi:' : language === 'ru' ? 'Название этажа/зала:' : 'Floor Name:'}
              </label>
              <input
                type="text"
                value={floorNameInput}
                onChange={(e) => setFloorNameInput(e.target.value)}
                placeholder={language === 'uz' ? 'masalan: 1-Qavat / Asosiy Zal' : language === 'ru' ? 'например: 1-й этаж / Главный зал' : 'e.g. 1st Floor / Main Hall'}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                {language === 'uz' ? 'Tavsifi:' : language === 'ru' ? 'Описание:' : 'Description:'}
              </label>
              <textarea
                value={floorDescInput}
                onChange={(e) => setFloorDescInput(e.target.value)}
                placeholder={language === 'uz' ? 'Atmosfera, joylashuv, manzaralar...' : language === 'ru' ? 'Атмосфера, расположение, вид...' : 'Atmosphere, views, layout details...'}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFloorModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                {t('save')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add / Edit Table Modal */}
      {isTableModalOpen && activeFloor && (
        <Modal
          isOpen={isTableModalOpen}
          onClose={() => setIsTableModalOpen(false)}
          title={editingTable ? `${t('edit')}: ${editingTable.table_number}` : `${t('floor_table_add')} (${activeFloor.name})`}
        >
          <form onSubmit={handleSaveTable} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('table_number')}:</label>
              <input
                type="text"
                value={tableNumberInput}
                onChange={(e) => setTableNumberInput(e.target.value)}
                placeholder="e.g. T-01, VIP-1"
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('table_seats')}:</label>
              <input
                type="number"
                min="1"
                max="50"
                value={tableCapacityInput}
                onChange={(e) => setTableCapacityInput(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                {language === 'uz' ? 'Stol shakli:' : language === 'ru' ? 'Форма стола:' : 'Table Shape:'}
              </label>
              <select
                value={tableShapeInput}
                onChange={(e) => setTableShapeInput(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-red-500 outline-none"
              >
                <option value="rectangle">{t('table_shape_rectangle')}</option>
                <option value="round">{t('table_shape_round')}</option>
                <option value="square">{t('table_shape_square')}</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsTableModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                {t('save')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
