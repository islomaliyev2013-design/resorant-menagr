import React from 'react';
import { Printer, Share2 } from 'lucide-react';
import { Modal } from './Modal';
import { formatUZS, formatDateTime } from '../../utils/formatters';
import { useRestaurant } from '../../context/RestaurantContext';
import toast from 'react-hot-toast';

export const ReceiptModal = ({ isOpen, onClose, order, payment }) => {
  const { settings, t, language } = useRestaurant();
  if (!isOpen || (!order && !payment)) return null;

  const dataOrder = order || {
    order_number: payment?.order_number || 'ORD-GEN',
    table_number: payment?.table_number || 'Direct',
    customer_name: payment?.customer_name || t('pos_guest'),
    created_at: payment?.created_at || new Date().toISOString(),
    items: [],
    subtotal: payment?.amount ? Math.round(payment.amount / 1.22) : 0,
    tax_amount: payment?.amount ? Math.round(payment.amount * 0.1) : 0,
    service_charge_amount: payment?.amount ? Math.round(payment.amount * 0.08) : 0,
    discount_amount: 0,
    total_amount: payment?.amount || 0,
    waiter_name: payment?.cashier_name || t('pay_cashier'),
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `RESTORA #${dataOrder.order_number}\n${t('total')}: ${formatUZS(dataOrder.total_amount)}\n${t('date')}: ${formatDateTime(dataOrder.created_at)}`
    );
    toast.success(
      language === 'uz'
        ? 'Chek ma\'lumotlari nusxalandi'
        : language === 'ru'
        ? 'Детали чека скопированы'
        : 'Receipt details copied to clipboard'
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('receipt_title')} maxWidth="max-w-md">
      {/* Receipt Visual Container */}
      <div id="printable-receipt" className="bg-white p-5 border border-dashed border-neutral-300 rounded-xl text-neutral-800 font-mono text-xs">
        {/* Header */}
        <div className="text-center pb-4 border-b border-dashed border-neutral-300">
          <div className="inline-block p-2 bg-red-50 rounded-full mb-2">
            <span className="text-red-600 font-extrabold text-base tracking-widest">RESTORA</span>
          </div>
          <h4 className="font-bold text-sm text-neutral-900 uppercase">{settings.name}</h4>
          <p className="text-[11px] text-neutral-500 mt-1 whitespace-pre-line">{settings.address}</p>
          <p className="text-[11px] text-neutral-500">Tel: {settings.phone}</p>
          <p className="text-[11px] text-neutral-500">INN: {settings.taxNumber || '309482711'}</p>
          {settings.receiptHeader && (
            <p className="text-[10px] text-neutral-500 mt-1 whitespace-pre-line">{settings.receiptHeader}</p>
          )}
        </div>

        {/* Order Details */}
        <div className="py-3 border-b border-dashed border-neutral-300 space-y-1">
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('receipt_no')}</span>
            <span className="font-bold text-neutral-900">#{dataOrder.order_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('pos_table')}</span>
            <span className="font-bold text-neutral-900">{dataOrder.table_number || t('pos_takeaway')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('pos_guest')}</span>
            <span>{dataOrder.customer_name || t('none')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('receipt_cashier')}</span>
            <span>{dataOrder.waiter_name || t('pay_cashier')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('res_date_time')}:</span>
            <span>{formatDateTime(dataOrder.created_at)}</span>
          </div>
        </div>

        {/* Itemized list */}
        <div className="py-3 border-b border-dashed border-neutral-300">
          <table className="w-full text-left">
            <thead>
              <tr className="text-neutral-400 font-semibold border-b border-neutral-100">
                <th className="pb-1">{language === 'uz' ? 'Taom' : language === 'ru' ? 'Блюдо' : 'Item'}</th>
                <th className="pb-1 text-center">{language === 'uz' ? 'Soni' : language === 'ru' ? 'Кол' : 'Qty'}</th>
                <th className="pb-1 text-right">{language === 'uz' ? 'Narx' : language === 'ru' ? 'Цена' : 'Price'}</th>
                <th className="pb-1 text-right">{t('total')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {dataOrder.items && dataOrder.items.length > 0 ? (
                dataOrder.items.map((item, idx) => (
                  <tr key={idx} className="py-1">
                    <td className="py-1 font-sans text-neutral-800 pr-1">{item.item_name}</td>
                    <td className="py-1 text-center font-bold text-neutral-900">{item.quantity}</td>
                    <td className="py-1 text-right text-neutral-500">{formatUZS(item.unit_price)}</td>
                    <td className="py-1 text-right font-semibold text-neutral-900">
                      {formatUZS(item.total_price || item.unit_price * item.quantity)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-2 text-center text-neutral-400 italic font-sans">
                    {language === 'uz'
                      ? 'Umumiy restoran xizmati'
                      : language === 'ru'
                      ? 'Общий счет ресторана'
                      : 'General Restaurant Service Order'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Calculation Totals */}
        <div className="py-3 border-b border-dashed border-neutral-300 space-y-1.5">
          <div className="flex justify-between text-neutral-600">
            <span>{t('receipt_subtotal')}</span>
            <span>{formatUZS(dataOrder.subtotal)}</span>
          </div>
          {dataOrder.discount_amount > 0 && (
            <div className="flex justify-between text-emerald-600 font-medium">
              <span>{t('pos_discount')}</span>
              <span>-{formatUZS(dataOrder.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-neutral-600">
            <span>{t('pos_tax').replace('12%', settings.taxRate + '%')}</span>
            <span>{formatUZS(dataOrder.tax_amount)}</span>
          </div>
          <div className="flex justify-between text-neutral-600">
            <span>{t('pos_service').replace('10%', settings.serviceChargeRate + '%')}</span>
            <span>{formatUZS(dataOrder.service_charge_amount)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-neutral-900 pt-1 border-t border-neutral-200">
            <span>{t('receipt_total')}</span>
            <span className="text-red-600 font-extrabold">{formatUZS(dataOrder.total_amount)}</span>
          </div>
        </div>

        {/* Payment confirmation */}
        {payment && (
          <div className="py-2.5 bg-neutral-50 rounded-lg px-2 my-2 border border-neutral-200 space-y-1">
            <div className="flex justify-between font-semibold">
              <span className="text-neutral-600">{t('receipt_payment_method')}</span>
              <span className="uppercase text-neutral-900">{payment.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">{t('pay_transaction_id')}:</span>
              <span className="text-neutral-700">{payment.transaction_id}</span>
            </div>
            {payment.payment_method === 'cash' && payment.cash_received > 0 && (
              <>
                <div className="flex justify-between text-neutral-500">
                  <span>{t('pay_cash_tendered')}:</span>
                  <span>{formatUZS(payment.cash_received)}</span>
                </div>
                <div className="flex justify-between font-bold text-neutral-800">
                  <span>{language === 'uz' ? 'Qaytim:' : language === 'ru' ? 'Сдача:' : 'Change Given:'}</span>
                  <span>{formatUZS(payment.cash_change)}</span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 text-center text-[10px] text-neutral-500 whitespace-pre-line leading-relaxed">
          {settings.receiptFooter || t('receipt_thank_you')}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 mt-6">
        <button
          onClick={handlePrint}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium shadow-sm transition-all"
        >
          <Printer className="w-4 h-4" />
          {t('receipt_print_btn')}
        </button>
        <button
          onClick={handleCopy}
          className="py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl font-medium transition-colors"
          title={t('receipt_copy_btn')}
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </Modal>
  );
};
