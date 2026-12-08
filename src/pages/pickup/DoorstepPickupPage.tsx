import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { geoApi } from '../../api/geo';
import { requestApi } from '../../api/requests';
import { catalogueApi } from '../../api/catalogue';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useUserLocation } from '../../context/LocationContext';
import confetti from 'canvas-confetti';
import {
  Truck,
  MapPin,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Smartphone,
  Crosshair,
  ShoppingBag,
} from 'lucide-react';

/** Formats a Date as local YYYY-MM-DD (avoids UTC midnight date-shift between 00:00 and 05:29 IST). */
const formatLocalYyyyMmDd = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const DoorstepPickupPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isBuyMode = searchParams.get('mode') === 'buy';
  const { user, openAuthModal } = useAuth();
  const { items: cartItems, totalPrice: cartTotalPrice, clearCart } = useCart();
  const { location: savedLocation, detectLocation, saveLocation, isDetecting } = useUserLocation();
  const [locationError, setLocationError] = useState<string | null>(null);

  // Retrieved device session from valuation flow & guest sell opt-in
  const [bookingData, setBookingData] = useState<any>(null);
  const [guestSellEnabled, setGuestSellEnabled] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('revoo_guest_sell') === '1';
    } catch {
      return false;
    }
  });
  const isGuestSell = !isBuyMode && !user;

  // Address fields
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const prefilledUserIdRef = useRef<string | null>(null);
  // A second number the agent can call if the first one doesn't answer (optional)
  const [altPhone, setAltPhone] = useState<string>('');
  const [addressLine1, setAddressLine1] = useState<string>('');
  const [addressLine2, setAddressLine2] = useState<string>('');
  // Areas inside the entered pincode (Mappls / India Post), offered as suggestions for Area / Locality
  const [areaOptions, setAreaOptions] = useState<string[]>([]);
  const [pincode, setPincode] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [state, setState] = useState<string>('Tamil Nadu');

  // Geo options from API
  const [statesList, setStatesList] = useState<string[]>([]);
  const [citiesList, setCitiesList] = useState<string[]>([]);
  const [isPincodeLoading, setIsPincodeLoading] = useState<boolean>(false);

  // Logistics Slot
  const [pickupDate, setPickupDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatLocalYyyyMmDd(tomorrow);
  });
  const [timeWindow, setTimeWindow] = useState<string>('Morning (10:00 AM - 01:00 PM)');

  // Submission
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successBooking, setSuccessBooking] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load cached sell booking & Indian states once
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem('revoo_pending_booking');
      if (cached) setBookingData(JSON.parse(cached));
    } catch {
      sessionStorage.removeItem('revoo_pending_booking');
    }
    geoApi.getStates().then(setStatesList);
  }, []);

  // Pre-fill contact fields once per user without overwriting user-typed values on profile refresh
  useEffect(() => {
    if (!user || prefilledUserIdRef.current === user.id) return;
    prefilledUserIdRef.current = user.id;
    if (user.fullName) setFullName((v) => v || user.fullName || '');
    if (user.phone) setPhone((v) => v || user.phone!.replace(/\D/g, '').slice(-10));
    if (user.email) setCustomerEmail((v) => v || user.email || '');
  }, [user]);

  // Pre-fill the address from the location the customer picked (navbar / first-visit prompt)
  useEffect(() => {
    if (!savedLocation) return;
    setPincode((p) => p || savedLocation.pincode);
    setCity((c) => c || savedLocation.city);
    if (savedLocation.state) setState((s) => (s && s !== 'Tamil Nadu' ? s : savedLocation.state));
    setAddressLine2((a) => a || savedLocation.area || '');
  }, [savedLocation]);

  const handleUseCurrentLocation = async () => {
    setLocationError(null);
    try {
      const found = await detectLocation();
      saveLocation(found);
      setPincode(found.pincode);
      if (found.city) setCity(found.city);
      if (found.state) setState(found.state);
      if (found.area) setAddressLine2(found.area);
    } catch (err: any) {
      setLocationError(err?.message || "We couldn't detect your location. Please type your pincode.");
    }
  };

  useEffect(() => {
    setAreaOptions([]);
    if (!/^\d{6}$/.test(pincode)) return;
    let live = true;
    geoApi.pincodeAreas(pincode).then((info) => live && setAreaOptions(info?.areas || []));
    return () => {
      live = false;
    };
  }, [pincode]);

  // Load cities whenever state changes
  useEffect(() => {
    if (state) {
      geoApi.getCities(state).then(setCitiesList);
    }
  }, [state]);

  // Handle Pincode Auto-Fill
  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);

    if (clean.length === 6) {
      setIsPincodeLoading(true);
      const match = await geoApi.lookupPincode(clean);
      if (match) {
        if (match.city) setCity(match.city);
        if (match.state) setState(match.state);
      }
      setIsPincodeLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (altPhone && altPhone === phone) {
      setErrorMsg(
        isGuestSell
          ? 'Your alternative number is the same as your phone number. Please enter a different 10-digit number.'
          : 'Your alternative number is the same as your phone number. Enter a different number, or leave it empty.'
      );
      return;
    }

    if (isBuyMode) {
      if (cartItems.length === 0) {
        navigate('/buy');
        return;
      }
      const emailToUse = (customerEmail || user?.email || '').trim();
      if (!emailToUse) {
        setErrorMsg('Please enter your email address for order updates and tax invoice.');
        return;
      }
      setIsSubmitting(true);
      try {
        const formattedAddress = [addressLine1, addressLine2, city, `${state} - ${pincode}`].filter(Boolean).join(', ');
        let lastInvoice: any = null;
        const orderQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const orderTotal = cartTotalPrice;

        for (const item of cartItems) {
          lastInvoice = await catalogueApi.createOrderInvoice({
            customerName: fullName.trim(),
            customerPhone: phone.trim(),
            customerEmail: emailToUse,
            shippingAddress: formattedAddress,
            addressTag: 'Home',
            productId: item.product._id,
            productName: item.product.name,
            brand: item.product.brand,
            storage: item.product.storage,
            color: item.product.color,
            grade: item.product.grade,
            quantity: item.quantity,
            unitPrice: item.product.salePrice,
            totalAmount: item.product.salePrice * item.quantity,
            paymentMethod: 'Cash on Delivery (COD)',
          });
        }
        clearCart();
        setSuccessBooking({
          ...(lastInvoice || {}),
          isBuyOrder: true,
          orderTotal,
          itemCount: orderQty,
          productTitle: cartItems.map((i) => i.product.name).join(', '),
        });
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#E11D48', '#EC4899', '#8B5CF6', '#F59E0B'],
        });
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || 'Failed to place order. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!bookingData) {
      navigate('/sell');
      return;
    }
    if (!user && !guestSellEnabled) {
      openAuthModal({
        guestLabel: 'Continue without login · Book doorstep pickup',
        onContinueAsGuest: () => {
          try {
            sessionStorage.setItem('revoo_guest_sell', '1');
          } catch {
            // ignore
          }
          setGuestSellEnabled(true);
        },
      });
      return;
    }

    if (isGuestSell) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        setErrorMsg('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(altPhone)) {
        setErrorMsg('Please enter a valid 10-digit alternative phone number.');
        return;
      }
      if (altPhone === phone) {
        setErrorMsg('Alternative phone number must be different from your primary phone number.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customerEmail.trim())) {
        setErrorMsg('Please enter a valid email address so we can send your booking number.');
        return;
      }
      if (!addressLine1.trim() || !addressLine2.trim() || !city.trim() || !state.trim() || !/^\d{6}$/.test(pincode)) {
        setErrorMsg('Please fill in all address fields (street, area/locality, pincode, state and city).');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const payload: any = {
        device: bookingData.device,
        modelId: bookingData.device?.modelId,
        variantId: bookingData.device?.variantId,
        variantCapacity: bookingData.device?.variant,
        conditions: bookingData.conditions,
        indicativeValuation: bookingData.indicativeValuation,
        pickupAddress: {
          fullName: fullName.trim(),
          phone,
          alternatePhone: altPhone || undefined,
          email: customerEmail.trim() || undefined,
          addressLine1: addressLine1.trim(),
          addressLine2: addressLine2.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode,
        },
        scheduledPickupDate: pickupDate,
        preferredTimeWindow: timeWindow,
        paymentDetails: {
          paymentMethod: 'INSTANT_CASH',
        },
      };

      const result = await requestApi.submitBuybackRequest(payload);
      setSuccessBooking({
        ...(result || { requestNumber: 'GENIE-' + Math.floor(100000 + Math.random() * 900000) }),
        _bookedAsGuest: isGuestSell,
        _sentToEmail: customerEmail.trim() || (result as any)?.confirmationEmail,
      });
      sessionStorage.removeItem('revoo_pending_booking');
      sessionStorage.removeItem('revoo_guest_sell');

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E11D48', '#EC4899', '#8B5CF6', '#F59E0B'],
      });
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to confirm booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successBooking) {
    if (successBooking.isBuyOrder) {
      return (
        <div className="w-full max-w-lg mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto dark:bg-emerald-400/10 dark:text-emerald-300">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Order Confirmed!
            </h1>
            <p className="text-xs text-slate-500">
              Order Number:{' '}
              <strong className="text-slate-900 font-mono">
                {successBooking.orderNumber || successBooking.invoiceNumber || 'GENIE-ORD'}
              </strong>
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card text-left space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Device ({successBooking.itemCount || 1})</span>
              <span className="font-bold text-slate-900 text-right">{successBooking.productTitle || successBooking.productName}</span>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Delivery Date & Slot</span>
              <span className="font-bold text-slate-900">{pickupDate} • {timeWindow.split(' ')[0]}</span>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Shipping Address</span>
              <span className="font-bold text-slate-900 text-right">{addressLine1}, {city} ({pincode})</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Pay on Delivery (COD)</span>
              <span className="font-black text-emerald-600 text-base">
                ₹{Number(successBooking.orderTotal ?? successBooking.totalAmount ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button onClick={() => navigate('/buy')} className="w-full py-3.5 rounded-2xl btn-genie w-full">
              Continue Shopping
            </button>
            <button onClick={() => navigate('/')} className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-slate-600 transition">
              Back to Home
            </button>
          </div>
        </div>
      );
    }

    const confirmedRef = successBooking.requestNumber
      ? successBooking.requestNumber.replace(/^REV-/i, 'GENIE-')
      : 'GENIE-89421';

    return (
      <div className="w-full max-w-lg mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto dark:bg-amber-400/10 dark:text-amber-300">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Doorstep Pickup Confirmed!
          </h1>
          <p className="text-xs text-slate-500">
            Booking ID: <strong className="text-slate-900 font-mono">{confirmedRef}</strong>
          </p>
        </div>

        {successBooking._bookedAsGuest && (successBooking._sentToEmail || customerEmail) && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            <p className="font-bold">
              Booking number <span className="font-mono">{confirmedRef}</span> has been sent to{' '}
              <span className="underline">{successBooking._sentToEmail || customerEmail}</span>.
            </p>
            <p className="mt-1 text-[11px] opacity-90">
              Once our pickup partner verifies your device at your doorstep, all confirmation and verification details will also be sent to this email.
            </p>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card text-left space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-slate-500 font-medium">Pickup Date & Window</span>
            <span className="font-bold text-slate-900">{pickupDate} • {timeWindow.split(' ')[0]}</span>
          </div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-slate-500 font-medium">Address</span>
            <span className="font-bold text-slate-900 text-right">{addressLine1}, {city} ({pincode})</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">Expected Payout</span>
            <span className="font-black text-amber-500 text-base">
              ₹{bookingData?.indicativeValuation?.toLocaleString('en-IN') || 'Quote'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <button
            onClick={() => navigate(`/track?id=${encodeURIComponent(confirmedRef)}`)}
            className="w-full py-3.5 rounded-2xl btn-genie w-full"
          >
            Track Live Request Status
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-slate-600 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // 1. Auth choice for Sell Flow when neither logged in nor guest-sell chosen yet (buy checkout supports both)
  if (!isBuyMode && !user && !guestSellEnabled) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-16 sm:py-24 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto dark:bg-amber-400/10 dark:text-amber-300">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Book Your Free Doorstep Pickup
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            Log in with Google or email to save your booking to your account, or continue without login and receive your booking code by email.
          </p>
        </div>

        {bookingData && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 dark:bg-amber-400/10 dark:border-amber-400/20 text-left flex items-center justify-between text-xs shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="font-extrabold text-slate-900">{bookingData.device?.modelName}</p>
                <p className="text-[11px] text-slate-500 font-mono">{bookingData.device?.variant}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Locked Value</span>
              <p className="font-black text-ink dark:text-white text-sm">
                ₹{bookingData.indicativeValuation?.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2.5 pt-2">
          <button
            onClick={() =>
              openAuthModal({
                guestLabel: 'Continue without login · Book doorstep pickup',
                onContinueAsGuest: () => {
                  try {
                    sessionStorage.setItem('revoo_guest_sell', '1');
                  } catch {
                    // ignore
                  }
                  setGuestSellEnabled(true);
                },
              })
            }
            className="w-full py-4 rounded-2xl btn-genie w-full !py-4 !text-base"
          >
            <span>Log in to continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.setItem('revoo_guest_sell', '1');
              } catch {
                // ignore
              }
              setGuestSellEnabled(true);
            }}
            className="w-full py-3.5 rounded-2xl border border-slate-300 bg-white text-xs font-extrabold text-slate-800 hover:bg-slate-50 transition flex items-center justify-center gap-2 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
          >
            <span>Continue without login · Book doorstep pickup</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => navigate('/sell')}
            className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-slate-600 transition"
          >
            ← Return to Device Valuation
          </button>
        </div>
      </div>
    );
  }

  // 2A. Buy Mode with empty cart
  if (isBuyMode && cartItems.length === 0) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-16 sm:py-24 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8 text-emerald-500" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Your Cart Is Empty</h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            Browse our 32-point certified refurbished smartphones and add a device to proceed with doorstep delivery.
          </p>
        </div>
        <button onClick={() => navigate('/buy')} className="w-full py-4 rounded-2xl btn-genie w-full !py-4 !text-base">
          <span>Browse Certified Phones</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // 2B. Missing Device Assessment in Sell Mode: Guide user to select a device first
  if (!isBuyMode && !bookingData) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-16 sm:py-24 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Smartphone className="w-8 h-8 text-amber-500" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            No Device Selected Yet
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            Please choose your smartphone and complete the 30-second condition evaluation first to calculate your guaranteed buyback price.
          </p>
        </div>

        <button
          onClick={() => navigate('/sell')}
          className="w-full py-4 rounded-2xl btn-genie w-full !py-4 !text-base"
        >
          <span>Select Device to Sell</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
          {isBuyMode ? (
            <>
              <ShoppingBag className="w-6 h-6 text-emerald-500" /> Complete Doorstep Order
            </>
          ) : (
            <>
              <Truck className="w-6 h-6 text-amber-500" /> Book Doorstep Pickup
            </>
          )}
        </h1>
        <p className="text-xs text-slate-500">
          {isBuyMode
            ? 'Free doorstep delivery across Tamil Nadu with Cash on Delivery'
            : 'We service all districts across Tamil Nadu with free pickup and on-spot payment'}
        </p>
      </div>

      {/* Order or Valuation summary strip */}
      {isBuyMode ? (
        <div className="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-400/10 dark:border-emerald-400/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-14 bg-white rounded-xl p-1 border border-slate-200 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-sm text-slate-900 truncate">
                {cartItems.map((i) => `${i.product.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')}
              </h3>
              <p className="text-[11px] text-slate-500 font-mono truncate">
                {cartItems[0]?.product.storage} • Cash on Delivery
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Order Total</span>
            <p className="text-lg font-black text-emerald-700 dark:text-emerald-300">
              ₹{cartTotalPrice.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      ) : (
        bookingData && (
          <div className="p-4 rounded-3xl bg-amber-50 border border-amber-200 dark:bg-amber-400/10 dark:border-amber-400/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-14 bg-white rounded-xl p-1 border border-slate-200 flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900">
                  {bookingData.device?.modelName}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  {bookingData.device?.variant} • {typeof bookingData.device?.brand === 'object' ? (bookingData.device?.brand?.name || 'Device') : (bookingData.device?.brand || 'Device')}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Guaranteed Payout</span>
              <p className="text-lg font-black text-ink dark:text-white">
                ₹{bookingData.indicativeValuation?.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        )
      )}

      {isGuestSell && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs dark:bg-indigo-500/10 dark:border-indigo-400/30 dark:text-indigo-100">
          <p className="font-bold">Guest Doorstep Verification Booking (No Login Required)</p>
          <p className="mt-1 text-[11px] opacity-85">
            All contact details (including email &amp; alternative phone number) and complete pickup address fields are required. Your booking number and doorstep verification details will be emailed directly to you.
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Contact info */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-500" /> 1. Contact Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Kumar"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone number (our agent will call before arriving)</label>
              <input
                type="tel"
                required
                inputMode="numeric"
                pattern="[0-9]{10}"
                title="Enter a 10-digit mobile number"
                maxLength={10}
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').slice(0, 10))}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label htmlFor="pickup-alt-phone" className="block text-xs font-bold text-slate-700 mb-1">
                Alternative phone number{' '}
                {!isGuestSell && <span className="font-medium text-slate-400">(optional)</span>}
              </label>
              <input
                id="pickup-alt-phone"
                type="tel"
                required={isGuestSell}
                inputMode="numeric"
                autoComplete="tel"
                pattern="[6-9][0-9]{9}"
                title="Enter a 10-digit mobile number"
                maxLength={10}
                placeholder="Another number to reach you"
                value={altPhone}
                onChange={(e) => setAltPhone(e.target.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').slice(0, 10))}
                aria-describedby="pickup-alt-phone-hint"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <p id="pickup-alt-phone-hint" className={`mt-1 text-[11px] ${altPhone && altPhone === phone ? 'font-semibold text-amber-700' : 'text-slate-500'}`}>
                {altPhone && altPhone === phone
                  ? isGuestSell
                    ? 'Must be different from your primary phone number.'
                    : 'This is the same as your phone number. Enter a different one, or leave it empty.'
                  : "We'll call this if we can't reach you on your main number."}
              </p>
            </div>
            <div>
              <label htmlFor="pickup-email" className="block text-xs font-bold text-slate-700 mb-1">
                Email Address{' '}
                <span className="font-medium text-slate-400">
                  {isBuyMode
                    ? '(for order invoice)'
                    : isGuestSell
                      ? '(required · booking number & verification details sent here)'
                      : '(for booking confirmation & final invoice)'}
                </span>
              </label>
              <input
                id="pickup-email"
                type="email"
                required={isBuyMode || isGuestSell}
                placeholder="you@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Pickup address with India Geo autocomplete */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-500" /> 2. Pickup Address (Doorstep Location)
          </h2>
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isDetecting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-amber-100 disabled:opacity-70 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200"
          >
            {isDetecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4 text-amber-600 dark:text-amber-300" />}
            {isDetecting ? 'Detecting your location…' : 'Use my current location'}
          </button>
          {locationError && <p className="text-xs font-medium text-red-600 dark:text-red-400">{locationError}</p>}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Flat, House No., Building, Street
              </label>
              <input
                type="text"
                required
                placeholder="e.g. No. 42, North Mada Street, Near Anna Nagar Post Office"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Area / Locality {!isGuestSell && <span className="font-medium text-slate-400">(optional)</span>}
              </label>
              <input
                type="text"
                required={isGuestSell}
                placeholder={areaOptions.length ? `e.g. ${areaOptions[0]}` : 'e.g. Anna Nagar'}
                list="pickup-area-options"
                autoComplete="off"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <datalist id="pickup-area-options">
                {areaOptions.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Pincode with Auto-Fill */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Pincode</span>
                  {isPincodeLoading && <span className="text-[10px] text-amber-500">Checking...</span>}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="e.g. 600001"
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {/* State */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  {(statesList.includes(state) || !state ? statesList : [state, ...statesList]).map((s, idx) => {
                    const label = typeof s === 'string' ? s : (s as any)?.name || (s as any)?.state || '';
                    return (
                      <option key={`${label}-${idx}`} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* City */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chennai, Coimbatore"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  list="city-options"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <datalist id="city-options">
                  {citiesList.map((c, idx) => {
                    const label = typeof c === 'string' ? c : (c as any)?.city || (c as any)?.name || '';
                    return (
                      <option key={`${label}-${idx}`} value={label} />
                    );
                  })}
                </datalist>
              </div>
            </div>
          </div>
        </div>

        {/* Date & Time Slot */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" /> 3. Select Pickup Date & Slot
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isBuyMode ? 'Preferred Delivery Date' : 'Pickup Date'}
              </label>
              <input
                type="date"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                min={formatLocalYyyyMmDd(new Date())}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Time Window</label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="Morning (10:00 AM - 01:00 PM)">Morning (10:00 AM - 01:00 PM)</option>
                <option value="Afternoon (01:00 PM - 04:00 PM)">Afternoon (01:00 PM - 04:00 PM)</option>
                <option value="Evening (04:00 PM - 07:00 PM)">Evening (04:00 PM - 07:00 PM)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Booking */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-genie w-full !py-4 !text-base"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Scheduling Verified Collection...</span>
              </>
            ) : (
              <>
                <span>
                  {isBuyMode
                    ? `Place Order · ₹${cartTotalPrice.toLocaleString('en-IN')}`
                    : 'Confirm Pickup & Lock Valuation'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
