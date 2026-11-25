import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { formatUZS } from '../../utils/formatters';
import { useRestaurant } from '../../context/RestaurantContext';
import { Smartphone, QrCode, CheckCircle2, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export const ClickPaymentModal = ({ isOpen, onClose, order, onPaymentSuccess }) => {
  const { settings, processPayment, t, language } = useRestaurant();
  const [activeTab, setActiveTab] = useState('qr'); // 'qr', 'ussd', 'phone'
  const [phoneNumber, setPhoneNumber] = useState(order?.customer_phone || '+998 ');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transId] = useState(() => `CLK-${Date.now().toString().slice(-6)}`);

  if (!isOpen || !order) return null;

  const totalAmount = order.total_amount;
  const merchantId = settings.clickMerchantId || '98214';
  const serviceId = settings.clickServiceId || '38491';

  // Click URL Simulation per official Click Merchant specs
  const clickInvoiceUrl = `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${totalAmount}&transaction_param=${order.order_number}&return_url=https://restora.uz/checkout/success`;

  const handleSimulateApproval = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentSuccess(true);
      const paymentRecord = processPayment({
        order_id: order.id,
        amount: totalAmount,
        payment_method: 'click',
        transaction_id: transId,
        click_payment_id: `CLICK-${Math.floor(100000 + Math.random() * 900000)}`,
        notes: `Click Evolution payment verified for ${order.order_number}`,
      });
      if (onPaymentSuccess) {
        onPaymentSuccess(paymentRecord);
      }
      toast.success(`${t('click_success')} (${formatUZS(totalAmount)})`, {
        icon: '💳',
      });
    }, 1500);
  };

  const handleReset = () => {
    setPaymentSuccess(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('click_modal_title')} subtitle={t('click_modal_sub')} maxWidth="max-w-lg">
      <div className="space-y-5">
        {/* Click Official Branding Banner */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-inner font-extrabold text-blue-600 text-xl">
              C
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-wide">click</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono">MERCHANT API</span>
              </div>
              <p className="text-xs text-blue-100">{t('click_modal_sub')}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-blue-200 block uppercase font-mono">{t('total')}</span>
            <span className="text-lg font-black">{formatUZS(totalAmount)}</span>
          </div>
        </div>

        {/* Merchant Info Pill */}
        <div className="flex items-center justify-between px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-600 font-mono">
          <span>Service ID: <strong className="text-neutral-900">{serviceId}</strong></span>
          <span>Merchant ID: <strong className="text-neutral-900">{merchantId}</strong></span>
          <span>Order: <strong className="text-red-600">{order.order_number}</strong></span>
        </div>

        {/* Notice for Demo Mode */}
        <div className="flex items-start gap-2.5 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p>
            {language === 'uz'
              ? "Sinov (Sandbox) rejimi: Haqiqiy Click to'lovlari uchun Sozlamalarda yuridik savdogar kalitlarini kiriting. Test qilish uchun quyidagi tugmani bosing."
              : language === 'ru'
              ? 'Тестовый режим (Sandbox): Для реальных платежей Click укажите ключи мерчанта в Настройках. Для проверки нажмите кнопку подтверждения ниже.'
              : 'Sandbox / Demo Mode: Real Click transactions require registered merchant credentials in Settings. Click the confirmation button below to simulate payment.'}
          </p>
        </div>

        {!paymentSuccess ? (
          <>
            {/* Tabs */}
            <div className="flex bg-neutral-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('qr')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'qr' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <QrCode className="w-4 h-4" />
                {t('click_qr_tab')}
              </button>
              <button
                onClick={() => setActiveTab('phone')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'phone' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                {t('click_invoice_tab')}
              </button>
              <button
                onClick={() => setActiveTab('ussd')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'ussd' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <span>#</span>
                {t('click_ussd_tab')}
              </button>
            </div>

            {/* Tab Contents */}
            {activeTab === 'qr' && (
              <div className="text-center py-4 bg-white rounded-xl border border-neutral-200 p-4 space-y-3">
                <p className="text-xs text-neutral-600">{t('click_scan_desc')}</p>
                <div className="relative inline-block p-4 bg-white border-2 border-blue-500 rounded-2xl shadow-md">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(clickInvoiceUrl)}`}
                    alt="Click Payment QR"
                    className="w-44 h-44 mx-auto"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
                    <span className="text-blue-900 font-extrabold text-3xl">CLICK</span>
                  </div>
                </div>
                <div className="text-[11px] text-neutral-500 font-mono">
                  Tx Ref: {transId}
                </div>
              </div>
            )}

            {activeTab === 'phone' && (
              <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                <label className="block text-xs font-medium text-neutral-700">
                  {t('cust_contact')} (Click):
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="flex-1 px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <button
                    onClick={() => toast.success(`Click Push: ${phoneNumber}`)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                  >
                    {t('confirm')}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'ussd' && (
              <div className="p-5 bg-neutral-900 text-white rounded-xl text-center space-y-3 font-mono">
                <p className="text-xs text-neutral-400">{t('click_ussd_tab')}:</p>
                <div className="text-lg font-bold text-emerald-400 tracking-wider bg-neutral-800 py-3 rounded-lg border border-neutral-700">
                  *880*{serviceId}*{totalAmount}#
                </div>
              </div>
            )}

            {/* Test Simulation Button */}
            <div className="pt-2">
              <button
                onClick={handleSimulateApproval}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    {t('click_processing')}
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    {t('click_simulate_btn')} ({formatUZS(totalAmount)})
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          /* Payment Success State */
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-neutral-900">{t('click_success')}</h4>
              <p className="text-xs text-neutral-500 mt-1">
                {t('pay_transaction_id')}: <span className="font-mono font-semibold text-neutral-800">{transId}</span>
              </p>
              <p className="text-sm font-bold text-emerald-600 mt-1">
                {formatUZS(totalAmount)}
              </p>
            </div>
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-600">
              #{order.order_number} • {t('click_fiscal_registered')}
            </div>
            <button
              onClick={handleReset}
              className="py-2.5 px-6 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold"
            >
              {t('close')}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
