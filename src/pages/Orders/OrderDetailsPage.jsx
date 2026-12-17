import React from 'react';
import { MapPin, Truck } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders } = useApp();

  const order = orders.find((o) => o.id === orderId) || orders[0];
  if (!order) return null;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title={`Order #${order.id}`} subtitle={order.date} />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 space-y-4 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5 text-[#101C2B]">
        <div className="flex items-center justify-between rounded-[20px] bg-[#101C2B] p-4 text-white">
          <div>
            <div className="text-[10.5px] font-bold tracking-wider text-[#C49A4A] uppercase">
              {order.paymentStatus}
            </div>
            <div className="mt-0.5 font-display text-[17px] font-extrabold">{order.status}</div>
            <div className="mt-0.5 text-[11px] text-white/65">
              Est. Delivery: {order.estimatedDelivery}
            </div>
          </div>
          <PrimaryButton onClick={() => navigate(`/orders/${order.id}/track`)} className="px-4 py-2 text-[11.5px]">
            <Truck className="h-3.5 w-3.5" /> Track
          </PrimaryButton>
        </div>

        {/* Items */}
        <div className="rounded-[20px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <h2 className="font-display text-[13.5px] font-bold">Items Ordered</h2>
          <div className="mt-3 divide-y divide-[#E5E7EB]">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-[12px] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-[12.5px] font-bold">{item.name}</div>
                  <div className="text-[11px] text-[#252B33]/60">
                    {item.variant} • Qty {item.qty}
                  </div>
                </div>
                <span className="font-display text-[13px] font-bold">
                  {formatCurrency(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping Address */}
        <div className="rounded-[20px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <div className="flex items-center gap-2 font-display text-[13.5px] font-bold">
            <MapPin className="h-4 w-4 text-[#C49A4A]" /> Delivery Address
          </div>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#252B33]/75">
            {order.shippingAddress}
          </p>
          <p className="mt-2 text-[11px] font-semibold text-[#101C2B]">
            Tracking: <span className="font-mono text-[#9B7732]">{order.trackingNumber}</span>
          </p>
        </div>

        {/* Totals */}
        <div className="rounded-[20px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6 text-[12.5px]">
          <div className="flex justify-between text-[#252B33]/70">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="mt-1 flex justify-between text-[#252B33]/70">
            <span>Shipping ({order.carrier})</span>
            <span>{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span>
          </div>
          <div className="mt-2.5 flex justify-between border-t border-[#E5E7EB] pt-2.5 font-display text-[15px] font-extrabold text-[#101C2B]">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
