import React from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Hammer, Package, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';

const STAGES = [
  {
    title: 'Order Placed & Verified',
    detail: 'Order specs logged with Frontline Mint Operations.',
    time: 'Day 1 • 09:15 AM',
  },
  {
    title: 'Die & Artwork Inspection',
    detail: 'Engraved relief and enamel tooling verified.',
    time: 'Day 1 • 02:40 PM',
  },
  {
    title: 'Minting & Hand Finishing',
    detail: 'Die-struck brass plated, antiqued, and hand-buffed.',
    time: 'Day 2 • 11:10 AM',
  },
  {
    title: 'Quality Control Passed',
    detail: 'Inspected under studio light for zero surface blemishes.',
    time: 'Day 2 • 04:55 PM',
  },
  {
    title: 'Shipped & In Transit',
    detail: 'Departed Maryland fulfillment vault via insured carrier.',
    time: 'Day 3 • 07:30 AM',
  },
  {
    title: 'Delivered',
    detail: 'Signed and received at destination address.',
    time: 'Pending',
  },
];

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const { orders } = useApp();
  const order = orders.find((o) => o.id === orderId) || orders[0];
  if (!order) return null;

  const copyTracking = () => {
    navigator.clipboard?.writeText(order.trackingNumber);
    toast.success('Tracking number copied');
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="Order Tracking" subtitle={`#${order.id}`} />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 space-y-4 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5 text-[#101C2B]">
        {/* Dark Hero Tracking Card */}
        <div className="rounded-[24px] bg-[#101C2B] p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C49A4A]/20 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#E8C97E] uppercase">
              <Truck className="h-3 w-3" /> {order.status}
            </span>
            <span className="text-[11px] text-white/60">{order.date}</span>
          </div>

          <div className="mt-3 font-display text-[17px] font-extrabold">
            Est. Arrival: {order.estimatedDelivery}
          </div>
          <p className="mt-0.5 text-[11.5px] text-white/70">{order.carrier}</p>

          <div className="mt-3.5 flex items-center justify-between rounded-[14px] bg-white/8 px-3 py-2.5">
            <div>
              <div className="text-[9.5px] font-bold tracking-wider text-white/50 uppercase">
                Tracking Number
              </div>
              <div className="font-mono text-[12px] font-bold text-[#E8C97E]">
                {order.trackingNumber}
              </div>
            </div>
            <button
              type="button"
              onClick={copyTracking}
              aria-label="Copy tracking number"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Timeline */}
        <div className="rounded-[24px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-[14.5px] font-bold text-[#101C2B]">
              Production & Delivery Timeline
            </h2>
            <ShieldCheck className="h-4 w-4 text-[#C49A4A]" />
          </div>

          <div className="relative space-y-5 pl-7">
            <div className="absolute top-2 bottom-2 left-[11px] w-[2px] bg-[#E5E7EB]" />

            {STAGES.map((stage, idx) => {
              const completed = idx <= order.currentStage;
              const active = idx === order.currentStage;
              return (
                <motion.div
                  key={stage.title}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="relative"
                >
                  <span
                    className={`absolute -left-7 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                      completed
                        ? 'border-[#C49A4A] bg-[#101C2B] text-[#E8C97E]'
                        : 'border-[#E5E7EB] bg-white text-[#252B33]/35'
                    } ${active ? 'ring-4 ring-[#C49A4A]/25' : ''}`}
                  >
                    {completed ? (
                      <Check className="h-3 w-3 stroke-[3]" />
                    ) : idx === 2 ? (
                      <Hammer className="h-3 w-3" />
                    ) : (
                      <Package className="h-3 w-3" />
                    )}
                  </span>

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        className={`font-display text-[12.5px] font-bold ${
                          completed ? 'text-[#101C2B]' : 'text-[#252B33]/45'
                        }`}
                      >
                        {stage.title}
                      </h3>
                      <p
                        className={`mt-0.5 text-[11px] leading-snug ${
                          completed ? 'text-[#252B33]/70' : 'text-[#252B33]/40'
                        }`}
                      >
                        {stage.detail}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-semibold text-[#C49A4A]">
                      {completed ? stage.time : ''}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
