import React, { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatUZS, formatDate } from '../utils/formatters';
import {
  UserCheck,
  Plus,
  Phone,
  DollarSign,
  ShieldCheck,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Users,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import toast from 'react-hot-toast';

export const Employees = () => {
  const { employees, addEmployee, updateEmployee, currentRole, t } = useRestaurant();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);

  // Form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [position, setPosition] = useState('waiter');
  const [salary, setSalary] = useState('');
  const [status, setStatus] = useState('active');

  const positions = [
    { id: 'administrator', label: t('emp_pos_administrator', 'Administrator / Boshqaruvchi') },
    { id: 'waiter', label: t('emp_pos_waiter', 'Ofitsiant') },
    { id: 'cashier', label: t('emp_pos_cashier', 'Kassir') },
    { id: 'chef', label: t('emp_pos_chef', 'Oshpaz / Bosh oshpaz') },
    { id: 'cleaner', label: t('emp_pos_cleaner', 'Xizmatchi / Tozalik xodimi') },
  ];

  const handleOpenModal = (emp = null) => {
    if (emp) {
      setEditingEmp(emp);
      setFullName(emp.full_name);
      setPhone(emp.phone);
      setPosition(emp.position);
      setSalary(emp.salary.toString());
      setStatus(emp.employment_status || 'active');
    } else {
      setEditingEmp(null);
      setFullName('');
      setPhone('+998 ');
      setPosition('waiter');
      setSalary('6000000');
      setStatus('active');
    }
    setIsModalOpen(true);
  };

  const handleSaveEmployee = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !salary) {
      toast.error(t('auth_fill_required'));
      return;
    }

    const payload = {
      full_name: fullName,
      phone,
      position,
      role_label: positions.find((p) => p.id === position)?.label || position,
      salary: Number(salary),
      employment_status: status,
    };

    if (editingEmp) {
      updateEmployee(editingEmp.id, payload);
    } else {
      addEmployee(payload);
    }
    setIsModalOpen(false);
  };

  const totalMonthlyPayroll = employees.reduce((sum, e) => sum + (e.salary || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t('nav_employees', 'Xodimlar')}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 font-medium">{t('emp_subtitle', 'Restoran jamoasi va rollar')}</span>
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">
            {t('emp_title', 'Xodimlar tarkibi va lavozimlar')}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t('emp_subtitle', 'Restoran jamoasi, oylik maoshlar, biriktirilgan vazifalar va ruxsatlar')}
          </p>
        </div>

        <button
          onClick={() => handleOpenModal(null)}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('emp_add', 'Xodim qo\'shish')}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('emp_total_team', 'Jami xodimlar')}</span>
            <UserCheck className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {employees.length}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('nav_employees', 'Restoran xodimlari')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('emp_monthly_payroll', 'Oylik maosh fondi')}</span>
            <DollarSign className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            {formatUZS(totalMonthlyPayroll)}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('exp_salary', 'Oylik xarajat')}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-semibold">
            <span>{t('emp_active_roles')}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {t('emp_5_roles')}
          </div>
          <div className="text-xs text-neutral-400 mt-0.5">
            {t('emp_roles_summary')}
          </div>
        </div>
      </div>

      {/* Employee Cards Grid */}
      {employees.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm p-12 text-center text-neutral-400 space-y-3">
          <Users className="w-12 h-12 mx-auto text-neutral-300 stroke-1" />
          <h4 className="text-sm font-bold text-neutral-700">{t('empty_employees_title', 'Xodimlar ro\'yxati bo\'sh')}</h4>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            {t('empty_employees_desc', 'Restoran jamoasini shakllantirish uchun "+ Xodim qo\'shish" tugmasini bosing.')}
          </p>
          <button
            onClick={() => handleOpenModal(null)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20 transition-all mt-2"
          >
            <Plus className="w-4 h-4" />
            {t('emp_add', 'Xodim qo\'shish')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                      {emp.avatar ? (
                        <img src={emp.avatar} alt={emp.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-neutral-600 text-base">
                          {emp.full_name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-neutral-900">{emp.full_name}</h4>
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded mt-0.5">
                        {t(`emp_pos_${emp.position.toLowerCase()}`, emp.position)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      emp.employment_status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {t(`emp_status_${emp.employment_status || 'active'}`, emp.employment_status || 'active')}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-neutral-600">
                    <span className="flex items-center gap-1.5 text-neutral-400">
                      <Phone className="w-3.5 h-3.5" />
                      {t('cust_contact', 'Telefon')}:
                    </span>
                    <span className="font-semibold text-neutral-800">{emp.phone}</span>
                  </div>

                  <div className="flex items-center justify-between text-neutral-600">
                    <span className="flex items-center gap-1.5 text-neutral-400">
                      <Clock className="w-3.5 h-3.5" />
                      {t('date', 'Ishga kirgan')}:
                    </span>
                    <span className="font-mono text-neutral-800">{formatDate(emp.hire_date)}</span>
                  </div>

                  <div className="flex items-center justify-between text-neutral-600 pt-1">
                    <span className="text-neutral-400 uppercase text-[10px] font-bold">{t('emp_salary_field', 'Oylik maoshi:')}</span>
                    <span className="font-mono font-black text-sm text-neutral-900">
                      {formatUZS(emp.salary)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenModal(emp)}
                  className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Edit2 className="w-3 h-3" />
                  {t('edit', 'Tahrirlash')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingEmp ? `${t('edit', 'Tahrirlash')}: ${editingEmp.full_name}` : t('emp_add', 'Xodim qo\'shish')}
        >
          <form onSubmit={handleSaveEmployee} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">{t('emp_fullname', 'F.I.Sh:')}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jasur Axmedov"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('cust_contact', 'Telefon raqami:')}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('emp_position', 'Lavozimi:')}</label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                >
                  {positions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('emp_salary_field', 'Oylik maoshi (so\'m):')}</label>
                <input
                  type="number"
                  step="100000"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="7500000"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">{t('emp_status', 'Holati:')}</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="active">{t('emp_status_active')}</option>
                  <option value="on_leave">{t('emp_status_on_leave')}</option>
                  <option value="terminated">{t('emp_status_terminated')}</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold"
              >
                {t('cancel', 'Bekor qilish')}
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-500/20"
              >
                {editingEmp ? t('save', 'Saqlash') : t('create', 'Yaratish')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
