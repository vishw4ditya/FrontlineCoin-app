import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, PackageCheck, ArrowRight } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PrimaryButton, SecondaryButton } from '../../components/common/UIPrimitives';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

export default function PaymentSuccessPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders } = useApp();
  const order = orders.find((o) => o.id === orderId) || orders[0];

  return (
    <div className="no-scrollbar flex h-full w-full flex-col items-center justify-between overflow-y-auto bg-[#101C2B] px-6 pt-12 pb-10 text-center text-white">
      <div className="mt-4 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 16, stiffness: 220 }}
          className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#C49A4A] bg-[#C49A4A]/18 shadow-[0_0_50px_rgba(196,154,74,0.35)]"
        >
          <CheckCircle2 className="h-10 w-10 text-[#E8C97E]" />
        </motion.div>

        <span className="mt-5 rounded-full border border-[#C49A4A]/40 bg-[#C49A4A]/15 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#E8C97E] uppercase">
          Demo Order Confirmed
        </span>

        <h1 className="mt-3 font-display text-[24px] font-extrabold tracking-tight">
          Order #{order?.id || orderId}
        </h1>
        <p className="mt-2 max-w-[290px] text-[12.5px] leading-relaxed text-white/70">
          Your simulated demonstration order has been recorded locally. No real payment was charged.
        </p>

        {order && (
          <div className="mt-6 w-full rounded-[22px] border border-white/10 bg-[#182536] p-4 text-left">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[12px]">
              <span className="text-white/60">Order Total (Demo)</span>
              <span className="font-display text-[15px] font-extrabold text-[#E8C97E]">
                {formatCurrency(order.total)}
              </span>
            </div>
            <div className="mt-3 space-y-1.5 text-[11.5px] text-white/75">
              <div className="flex justify-between">
                <span className="text-white/50">Carrier</span>
                <span className="font-semibold text-white">{order.carrier}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Est. Delivery</span>
                <span className="font-semibold text-white">{order.estimatedDelivery}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Status</span>
                <span className="font-semibold text-[#6BD098]">{order.paymentStatus}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="w-full space-y-2.5">
        <PrimaryButton
          onClick={() => navigate(`/orders/${order?.id || orderId}/track`)}
          className="w-full py-3.5"
        >
          <PackageCheck className="h-4 w-4" /> Track Simulated Order
        </PrimaryButton>
        <SecondaryButton
          dark
          onClick={() => navigate('/')}
          className="w-full"
        >
          Return to Home <ArrowRight className="h-4 w-4" />
        </SecondaryButton>
      </div>
    </div>
  );
}
