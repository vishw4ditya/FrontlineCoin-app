import React from 'react';
import { Box, Play, RefreshCw, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { settings, setSettings, resetDemoData, setHasSeenOnboarding } = useApp();

  const toggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="App & 3D Settings" />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 space-y-4 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5 text-[#101C2B]">
        {/* 3D Quality */}
        <div className="rounded-[22px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <div className="flex items-center gap-2 font-display text-[14px] font-bold">
            <Box className="h-4 w-4 text-[#C49A4A]" /> 3D Render Quality
          </div>
          <p className="mt-1 text-[11.5px] text-[#252B33]/65">
            Adjust Three.js PBR shadows and pixel ratio for your device.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { id: 'high', label: 'High PBR' },
              { id: 'balanced', label: 'Balanced' },
              { id: 'eco', label: 'Eco' },
            ].map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setSettings((prev) => ({ ...prev, quality3d: q.id }));
                  toast.success(`3D quality set to ${q.label}`);
                }}
                className={`rounded-[12px] py-2 text-[12px] font-bold ${
                  settings.quality3d === q.id
                    ? 'bg-[#101C2B] text-[#E8C97E]'
                    : 'bg-[#F4F2ED] text-[#101C2B]'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="divide-y divide-[#E5E7EB] rounded-[22px] bg-white px-4 shadow-xs ring-1 ring-[#101C2B]/6">
          {[
            { key: 'autoRotate3d', label: 'Auto-Rotate 3D Showcase Coins' },
            { key: 'orderAlerts', label: 'Order & Shipment Push Alerts' },
            { key: 'promoAlerts', label: 'Limited Release Coin Drops' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between py-3.5"
            >
              <span className="text-[13px] font-semibold">{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(settings[item.key])}
                onChange={() => toggle(item.key)}
                className="h-4 w-4 accent-[#C49A4A]"
              />
            </label>
          ))}
        </div>

        {/* Experience Controls */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setHasSeenOnboarding(false);
              navigate('/splash');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#101C2B] py-3 text-[12.5px] font-bold text-[#E8C97E]"
          >
            <Play className="h-4 w-4" /> Replay Splash & Onboarding
          </button>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              navigate('/');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#101C2B]/15 bg-white py-3 text-[12.5px] font-bold text-[#101C2B]"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Cart & Orders
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-[#252B33]/50">
          <RefreshCw className="h-3 w-3" /> Frontline Coins USA Customer App v1.0
        </div>
      </div>
    </div>
  );
}
