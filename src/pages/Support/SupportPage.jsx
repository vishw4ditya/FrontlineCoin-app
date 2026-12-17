import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { BRAND_INFO, FAQS } from '../../data/catalog';

export default function SupportPage() {
  const { orders, profile } = useApp();
  const [openFaq, setOpenFaq] = useState(0);
  const [topic, setTopic] = useState('Custom Coin Assistance');
  const [orderRef, setOrderRef] = useState(orders[0]?.id || '');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please enter your question or order details');
      return;
    }
    toast.success('Support message logged (demo). Expect response within 2 hours.');
    setMessage('');
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="Customer Support" subtitle={BRAND_INFO.availability} />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 space-y-4 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5 text-[#101C2B]">
        {/* Direct Contact Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${BRAND_INFO.phoneAlt}`}
            className="rounded-[20px] bg-[#101C2B] p-3.5 text-white shadow-sm"
          >
            <Phone className="h-4 w-4 text-[#E8C97E]" />
            <div className="mt-2 font-display text-[12.5px] font-bold">Call Mint Desk</div>
            <div className="mt-0.5 text-[10.5px] text-white/70">{BRAND_INFO.phoneDisplay}</div>
          </a>

          <a
            href={`mailto:${BRAND_INFO.email}`}
            className="rounded-[20px] bg-white p-3.5 text-[#101C2B] shadow-xs ring-1 ring-[#101C2B]/8"
          >
            <Mail className="h-4 w-4 text-[#C49A4A]" />
            <div className="mt-2 font-display text-[12.5px] font-bold">Email Support</div>
            <div className="mt-0.5 truncate text-[10.5px] text-[#252B33]/65">{BRAND_INFO.email}</div>
          </a>
        </div>

        <div className="flex items-center gap-2 rounded-[16px] bg-white px-3.5 py-2.5 text-[11.5px] text-[#252B33]/75 ring-1 ring-[#101C2B]/6">
          <MapPin className="h-4 w-4 shrink-0 text-[#C49A4A]" />
          <span>{BRAND_INFO.address}</span>
        </div>

        {/* Support Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-[22px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6"
        >
          <div className="flex items-center gap-2 font-display text-[14px] font-bold">
            <MessageSquare className="h-4 w-4 text-[#C49A4A]" /> Send Inquiry
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['Custom Coin Assistance', 'Order Inquiry', 'Rush Ceremony'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  topic === t ? 'bg-[#101C2B] text-[#E8C97E]' : 'bg-[#F4F2ED] text-[#101C2B]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {orders.length > 0 && (
            <select
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              className="h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-3 text-[12px] font-semibold"
            >
              <option value="">General Question (No Order)</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  Order #{o.id} — {o.status}
                </option>
              ))}
            </select>
          )}

          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Hi ${profile.name.split(' ')[0]}, tell us how our design or fulfillment team can help...`}
            className="w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 p-3 text-[12.5px] focus:border-[#C49A4A] focus:outline-none"
          />

          <PrimaryButton type="submit" className="w-full">
            <Send className="h-3.5 w-3.5" /> Submit Request
          </PrimaryButton>
        </form>

        {/* FAQs */}
        <div className="space-y-2">
          <h2 className="font-display text-[15px] font-extrabold text-[#101C2B]">
            Frequently Asked Questions
          </h2>
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-[18px] bg-white ring-1 ring-[#101C2B]/6"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 p-3.5 text-left"
                >
                  <span className="font-display text-[12.5px] font-bold text-[#101C2B]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#C49A4A] transition ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="border-t border-[#E5E7EB] px-3.5 py-3 text-[12px] leading-relaxed text-[#252B33]/75">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
