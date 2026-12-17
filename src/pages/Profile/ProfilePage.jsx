import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Edit3,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { BottomSheet, PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';

export default function ProfilePage() {
  const navigate = useNavigate();
  const {
    profile,
    setProfile,
    orders,
    wishlistIds,
    unreadNotifications,
    resetDemoData,
  } = useApp();

  const [editOpen, setEditOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const [nameInput, setNameInput] = useState(profile.name);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [unitInput, setUnitInput] = useState(profile.unit);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfile((prev) => ({
      ...prev,
      name: nameInput.trim() || prev.name,
      email: emailInput.trim() || prev.email,
      phone: phoneInput.trim() || prev.phone,
      unit: unitInput.trim() || prev.unit,
    }));
    setEditOpen(false);
    toast.success('Profile updated');
  };

  const menuRows = [
    {
      icon: Package,
      label: 'My Orders',
      meta: `${orders.length} order(s)`,
      onClick: () => navigate('/orders'),
    },
    {
      icon: MapPin,
      label: 'Saved Addresses',
      meta: `${profile.addresses.length} locations`,
      onClick: () => setAddressOpen(true),
    },
    {
      icon: Heart,
      label: 'Wishlist',
      meta: `${wishlistIds.length} saved`,
      onClick: () => navigate('/wishlist'),
    },
    {
      icon: CreditCard,
      label: 'Payment Methods',
      meta: 'Demo Vault',
      onClick: () => setPaymentOpen(true),
    },
    {
      icon: Bell,
      label: 'Notifications',
      meta: unreadNotifications > 0 ? `${unreadNotifications} new` : 'Up to date',
      onClick: () => navigate('/notifications'),
    },
    {
      icon: HelpCircle,
      label: 'Support & Help Center',
      meta: '24/7 Support',
      onClick: () => navigate('/support'),
    },
    {
      icon: Settings,
      label: 'App & 3D Settings',
      meta: 'Quality & Preferences',
      onClick: () => navigate('/settings'),
    },
  ];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader title="Member Profile" />

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        {/* Dark Profile Hero */}
        <div className="shrink-0 px-4 pt-2 pb-4 text-white">
          <div className="flex items-center justify-between rounded-[22px] border border-white/10 bg-[#172436] p-3.5 shadow-lg">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#C49A4A] bg-[#101C2B] font-display text-[18px] font-extrabold text-[#E8C97E]">
                {profile.name
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#C49A4A] uppercase">
                  <ShieldCheck className="h-3 w-3" /> {profile.tier}
                </div>
                <h1 className="truncate font-display text-[16px] font-extrabold text-white">
                  {profile.name}
                </h1>
                <p className="truncate text-[11.5px] text-white/65">{profile.unit}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              aria-label="Edit profile"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#E8C97E] hover:bg-white/15"
            >
              <Edit3 className="h-4 w-4" />
            </button>
          </div>

          {/* Quick Stats */}
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="rounded-[16px] border border-white/10 bg-[#172436] p-2.5 text-center"
            >
              <div className="font-display text-[18px] font-extrabold text-[#E8C97E]">
                {orders.length}
              </div>
              <div className="text-[10.5px] text-white/65">Orders</div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/wishlist')}
              className="rounded-[16px] border border-white/10 bg-[#172436] p-2.5 text-center"
            >
              <div className="font-display text-[18px] font-extrabold text-white">
                {wishlistIds.length}
              </div>
              <div className="text-[10.5px] text-white/65">Saved</div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/custom')}
              className="rounded-[16px] border border-white/10 bg-[#172436] p-2.5 text-center"
            >
              <div className="font-display text-[18px] font-extrabold text-[#6BD098]">$0</div>
              <div className="text-[10.5px] text-white/65">Mold Fee</div>
            </button>
          </div>
        </div>

        {/* Menu List Sheet */}
        <div className="pb-nav-safe flex-1 rounded-t-[28px] bg-[#F4F2ED] px-4 pt-4 text-[#101C2B]">
          <div className="divide-y divide-[#E5E7EB] overflow-hidden rounded-[20px] bg-white shadow-xs ring-1 ring-[#101C2B]/6">
            {menuRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.onClick}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left transition hover:bg-[#FAF7F0]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101C2B]/6 text-[#101C2B]">
                      <Icon className="h-4 w-4 text-[#9B7732]" />
                    </div>
                    <div>
                      <div className="font-display text-[12.5px] font-bold text-[#101C2B]">
                        {row.label}
                      </div>
                      <div className="text-[10.5px] text-[#252B33]/55">{row.meta}</div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#252B33]/40" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              navigate('/onboarding');
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-white py-2.5 text-[12.5px] font-bold text-red-600 shadow-xs transition hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" /> Log Out & Reset Demo Session
          </button>
        </div>
      </div>

      {/* Edit Profile Sheet */}
      <BottomSheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Personal Info">
        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div>
            <label className="text-[11px] font-bold uppercase text-[#252B33]/60">Full Name</label>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1 h-10 w-full rounded-[12px] bg-white px-3 text-[13px] ring-1 ring-[#101C2B]/10"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase text-[#252B33]/60">Unit / Org</label>
            <input
              value={unitInput}
              onChange={(e) => setUnitInput(e.target.value)}
              className="mt-1 h-10 w-full rounded-[12px] bg-white px-3 text-[13px] ring-1 ring-[#101C2B]/10"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase text-[#252B33]/60">Email</label>
            <input
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="mt-1 h-10 w-full rounded-[12px] bg-white px-3 text-[13px] ring-1 ring-[#101C2B]/10"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase text-[#252B33]/60">Phone</label>
            <input
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="mt-1 h-10 w-full rounded-[12px] bg-white px-3 text-[13px] ring-1 ring-[#101C2B]/10"
            />
          </div>
          <PrimaryButton type="submit" className="w-full">
            Save Changes
          </PrimaryButton>
        </form>
      </BottomSheet>

      {/* Addresses Sheet */}
      <BottomSheet open={addressOpen} onClose={() => setAddressOpen(false)} title="Saved Addresses">
        <div className="space-y-2.5">
          {profile.addresses.map((addr) => (
            <div key={addr.id} className="rounded-[16px] bg-white p-3.5 ring-1 ring-[#101C2B]/8">
              <div className="flex items-center justify-between">
                <span className="font-display text-[13px] font-bold">{addr.label}</span>
                {addr.isDefault && (
                  <span className="rounded-full bg-[#101C2B] px-2 py-0.5 text-[9.5px] font-bold text-[#E8C97E]">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-1 text-[12px] text-[#252B33]/75">
                {addr.recipient} • {addr.line1}, {addr.city}, {addr.state} {addr.zip}
              </p>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Payment Methods Sheet */}
      <BottomSheet open={paymentOpen} onClose={() => setPaymentOpen(false)} title="Payment Methods (Demo)">
        <div className="space-y-3">
          <div className="rounded-[18px] bg-[#101C2B] p-4 text-white">
            <div className="text-[10px] font-bold tracking-wider text-[#C49A4A] uppercase">
              Demonstration Card
            </div>
            <div className="mt-2 font-mono text-[15px] font-bold">•••• •••• •••• 4242</div>
            <div className="mt-1 text-[11px] text-white/65">
              Simulated checkout credential — no real card stored or billed.
            </div>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
