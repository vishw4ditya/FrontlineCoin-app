import React from 'react';
import { ChevronRight, Package, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

export default function OrdersPage() {
  const navigate = useNavigate();
  const { orders } = useApp();

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="My Orders" subtitle={`${orders.length} order(s)`} />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5">
        {orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No Orders Yet"
            description="Your challenge coin orders and custom mint proofs will appear here."
            action={<PrimaryButton onClick={() => navigate('/explore')}>Shop Coins</PrimaryButton>}
          />
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                onClick={() => navigate(`/orders/${order.id}`)}
                className="cursor-pointer rounded-[22px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6 transition hover:ring-[#C49A4A]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-[14px] font-extrabold text-[#101C2B]">
                      Order #{order.id}
                    </div>
                    <div className="text-[11px] text-[#252B33]/60">{order.date}</div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      order.status.includes('Delivered')
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#101C2B] text-[#E8C97E]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <img
                      key={idx}
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-[10px] object-cover ring-1 ring-[#101C2B]/10"
                    />
                  ))}
                  <div className="min-w-0 flex-1 pl-1">
                    <div className="truncate text-[12px] font-semibold text-[#101C2B]">
                      {order.items[0]?.name}
                    </div>
                    <div className="text-[11px] text-[#252B33]/60">
                      {order.items.reduce((s, i) => s + i.qty, 0)} coin(s) •{' '}
                      <strong className="text-[#101C2B]">{formatCurrency(order.total)}</strong>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#252B33]/40" />
                </div>

                <div className="mt-3 flex gap-2 border-t border-[#E5E7EB] pt-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/orders/${order.id}/track`);
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#101C2B] py-2 text-[11.5px] font-bold text-[#E8C97E]"
                  >
                    <Truck className="h-3.5 w-3.5" /> Track Order
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/orders/${order.id}`);
                    }}
                    className="flex-1 rounded-full border border-[#101C2B]/15 py-2 text-[11.5px] font-bold text-[#101C2B]"
                  >
                    View Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
