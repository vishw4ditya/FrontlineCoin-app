import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Info, Lock, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

const DELIVERY_OPTIONS = [
  { id: 'standard', name: 'Standard Insured Ground', eta: 'Dec 21–23, 2026', cost: 0 },
  { id: 'priority', name: 'UPS Priority Insured', eta: 'Dec 19, 2026', cost: 7.95 },
  { id: 'rush', name: 'Ceremony Next-Day Express', eta: 'Dec 18, 2026', cost: 19.95 },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartSubtotal, couponCode, profile, placeDemoOrder } = useApp();

  const [fullName, setFullName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [street, setStreet] = useState(profile.addresses[0]?.line1 || '1400 Tactical Way');
  const [city, setCity] = useState(profile.addresses[0]?.city || 'Baltimore');
  const [stateCode, setStateCode] = useState(profile.addresses[0]?.state || 'MD');
  const [zip, setZip] = useState(profile.addresses[0]?.zip || '21201');
  const [sameBilling, setSameBilling] = useState(true);
  const [deliveryId, setDeliveryId] = useState('priority');
  const [paymentMethod, setPaymentMethod] = useState('demo-card');
  const [errors, setErrors] = useState({});

  const discountRate =
    couponCode?.toUpperCase() === 'FRONTLINE15'
      ? 0.15
      : couponCode?.toUpperCase() === 'HONOR10'
      ? 0.1
      : 0;
  const discount = Number((cartSubtotal * discountRate).toFixed(2));
  const deliveryObj = DELIVERY_OPTIONS.find((d) => d.id === deliveryId) || DELIVERY_OPTIONS[0];
  const shipping =
    deliveryId === 'standard' && cartSubtotal - discount >= 45 ? 0 : deliveryObj.cost;
  const total = Math.max(0, cartSubtotal - discount + shipping);

  const validate = () => {
    const next = {};
    if (!fullName.trim()) next.fullName = 'Recipient name required';
    if (!email.includes('@')) next.email = 'Valid email required';
    if (!street.trim()) next.street = 'Street address required';
    if (!city.trim() || !stateCode.trim() || !zip.trim()) next.city = 'City, State & ZIP required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (!validate()) {
      toast.error('Please complete the highlighted shipping fields');
      return;
    }

    const order = placeDemoOrder({
      shippingAddress: `${fullName} • ${street}, ${city}, ${stateCode} ${zip}`,
      deliveryMethod: deliveryObj,
      paymentLabel:
        paymentMethod === 'demo-card' ? 'Simulated Card •••• 4242' : 'Demo Gov Purchase Order',
      subtotal: cartSubtotal,
      discount,
      shipping,
      total,
    });

    navigate(`/order-success/${order.id}`, { replace: true });
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="Checkout" subtitle="Simulated Demo Flow" />

      <form
        onSubmit={handlePlaceOrder}
        className="no-scrollbar pb-nav-safe min-h-0 flex-1 space-y-4 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5 text-[#101C2B]"
      >
        {/* Clear Demo Payment Disclosure */}
        <div className="flex items-start gap-2.5 rounded-[18px] border border-[#C49A4A]/45 bg-[#101C2B] p-3.5 text-white">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C97E]" />
          <div className="text-[11px] leading-relaxed text-white/85">
            <strong className="text-[#E8C97E]">Demonstration Checkout:</strong> This preview app simulates order placement locally. No real credit card charge or live payment gateway transaction is executed.
          </div>
        </div>

        {/* Shipping Information */}
        <section className="rounded-[20px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <h2 className="font-display text-[14px] font-bold text-[#101C2B]">
            1. Shipping Destination
          </h2>
          <div className="mt-3 space-y-2.5">
            <div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name / Rank"
                className="h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-3 text-[12.5px] font-medium focus:border-[#C49A4A] focus:outline-none"
              />
              {errors.fullName && <p className="mt-1 text-[10.5px] text-red-600">{errors.fullName}</p>}
            </div>

            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email for digital tracking"
                className="h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-3 text-[12.5px] font-medium focus:border-[#C49A4A] focus:outline-none"
              />
              {errors.email && <p className="mt-1 text-[10.5px] text-red-600">{errors.email}</p>}
            </div>

            <div>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Street Address / Unit"
                className="h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-3 text-[12.5px] font-medium focus:border-[#C49A4A] focus:outline-none"
              />
              {errors.street && <p className="mt-1 text-[10.5px] text-red-600">{errors.street}</p>}
            </div>

            <div className="grid grid-cols-5 gap-2">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="col-span-2 h-10 rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-3 text-[12.5px] font-medium focus:border-[#C49A4A] focus:outline-none"
              />
              <input
                type="text"
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                placeholder="State"
                className="col-span-1 h-10 rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-2.5 text-[12.5px] font-medium focus:border-[#C49A4A] focus:outline-none"
              />
              <input
                type="text"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="ZIP"
                className="col-span-2 h-10 rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED]/60 px-3 text-[12.5px] font-medium focus:border-[#C49A4A] focus:outline-none"
              />
            </div>
            {errors.city && <p className="text-[10.5px] text-red-600">{errors.city}</p>}

            <label className="flex items-center gap-2 pt-1 text-[12px] font-medium text-[#252B33]">
              <input
                type="checkbox"
                checked={sameBilling}
                onChange={(e) => setSameBilling(e.target.checked)}
                className="h-4 w-4 accent-[#C49A4A]"
              />
              Billing address matches shipping address
            </label>
          </div>
        </section>

        {/* Delivery Options */}
        <section className="rounded-[20px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-[#C49A4A]" />
            <h2 className="font-display text-[14px] font-bold text-[#101C2B]">
              2. Delivery Method
            </h2>
          </div>
          <div className="mt-3 space-y-2">
            {DELIVERY_OPTIONS.map((opt) => {
              const effectiveCost =
                opt.id === 'standard' && cartSubtotal - discount >= 45 ? 0 : opt.cost;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryId(opt.id)}
                  className={`flex w-full items-center justify-between rounded-[14px] border p-3 text-left transition ${
                    deliveryId === opt.id
                      ? 'border-[#C49A4A] bg-[#FAF6EC]'
                      : 'border-[#E5E7EB] bg-white'
                  }`}
                >
                  <div>
                    <div className="text-[12.5px] font-bold text-[#101C2B]">{opt.name}</div>
                    <div className="text-[11px] text-[#252B33]/65">Est. {opt.eta}</div>
                  </div>
                  <span className="font-display text-[13px] font-extrabold text-[#101C2B]">
                    {effectiveCost === 0 ? 'FREE' : formatCurrency(effectiveCost)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Simulated Payment Method */}
        <section className="rounded-[20px] bg-white p-4 shadow-xs ring-1 ring-[#101C2B]/6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#C49A4A]" />
              <h2 className="font-display text-[14px] font-bold text-[#101C2B]">
                3. Payment Selection (Demo)
              </h2>
            </div>
            <Lock className="h-3.5 w-3.5 text-[#16A34A]" />
          </div>

          <div className="mt-3 space-y-2">
            {[
              { id: 'demo-card', title: 'Test Card •••• 4242 (Simulated)', sub: 'Instant demo approval' },
              { id: 'gov-po', title: 'Federal / Agency Purchase Card (Demo)', sub: 'SAM.gov Verified Vendor' },
            ].map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => setPaymentMethod(pm.id)}
                className={`flex w-full items-center justify-between rounded-[14px] border p-3 text-left ${
                  paymentMethod === pm.id
                    ? 'border-[#101C2B] bg-[#101C2B] text-white'
                    : 'border-[#E5E7EB] bg-white text-[#101C2B]'
                }`}
              >
                <div>
                  <div className="text-[12.5px] font-bold">{pm.title}</div>
                  <div
                    className={`text-[10.5px] ${
                      paymentMethod === pm.id ? 'text-[#E8C97E]' : 'text-[#252B33]/60'
                    }`}
                  >
                    {pm.sub}
                  </div>
                </div>
                {paymentMethod === pm.id && <CheckCircle2 className="h-4 w-4 text-[#C49A4A]" />}
              </button>
            ))}
          </div>
        </section>

        {/* Order Summary */}
        <section className="rounded-[20px] bg-[#101C2B] p-4 text-white">
          <div className="flex items-center justify-between text-[12px] text-white/75">
            <span>Items ({cart.reduce((s, i) => s + i.qty, 0)})</span>
            <span>{formatCurrency(cartSubtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="mt-1 flex items-center justify-between text-[12px] text-[#6BD098]">
              <span>Promo Discount</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
          )}
          <div className="mt-1 flex items-center justify-between text-[12px] text-white/75">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-white/12 pt-2.5 font-display text-[16px] font-extrabold">
            <span>Total</span>
            <span className="text-[#E8C97E]">{formatCurrency(total)}</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10.5px] text-white/60">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C49A4A]" />
            Simulated local order preview • No external billing
          </div>
        </section>
      </form>

      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-[#101C2B]/8 bg-white/95 px-4 pt-3 pb-6 backdrop-blur-md">
        <PrimaryButton onClick={handlePlaceOrder} className="w-full py-3.5">
          Place Demo Order • {formatCurrency(total)}
        </PrimaryButton>
      </div>
    </div>
  );
}
