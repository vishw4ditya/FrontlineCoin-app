import React, { useState } from 'react';
import { Bell, CheckCheck, Package, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState('all');

  const filtered =
    filter === 'all' ? notifications : notifications.filter((n) => n.type === filter);

  const iconFor = (type) => {
    if (type === 'shipping') return Truck;
    if (type === 'promo') return Tag;
    if (type === 'order') return Package;
    return ShieldCheck;
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader
        showBack
        title="Notifications"
        rightAction={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            aria-label="Mark all read"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/8 text-[#E8C97E]"
          >
            <CheckCheck className="h-4 w-4" />
          </button>
        }
      />

      <div className="shrink-0 px-4 pt-1 pb-3">
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'shipping', label: 'Shipping' },
            { id: 'order', label: 'Orders' },
            { id: 'promo', label: 'Releases' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
                filter === tab.id
                  ? 'bg-[#C49A4A] text-[#101C2B] font-bold'
                  : 'bg-white/8 text-white/75'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 space-y-2.5 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#252B33]/60">
            <Bell className="mx-auto mb-2 h-6 w-6 text-[#C49A4A]" />
            No notifications in this category.
          </div>
        ) : (
          filtered.map((n) => {
            const Icon = iconFor(n.type);
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.link) navigate(n.link);
                }}
                className={`flex w-full items-start gap-3 rounded-[20px] p-3.5 text-left transition ${
                  n.read
                    ? 'bg-white/75 ring-1 ring-[#101C2B]/5'
                    : 'bg-white shadow-sm ring-1 ring-[#C49A4A]/50'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101C2B] text-[#E8C97E]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-[13px] font-bold text-[#101C2B]">
                      {n.title}
                    </h3>
                    {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#C49A4A]" />}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#252B33]/75">{n.body}</p>
                  <span className="mt-1.5 block text-[10px] font-semibold text-[#C49A4A]">
                    {n.time}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
