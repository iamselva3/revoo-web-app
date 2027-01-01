import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  CheckCircle2,
  FileText,
  Loader2,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useUserLocation } from '../../context/LocationContext';
import { GenieDatePicker } from '../../components/common/GenieDatePicker';
import {
  BikeConditionAnswers,
  BikeEvaluationFlow,
  buildBikeConditionSummary,
  emptyBikeAnswers,
  formatBikeConditionText,
} from './BikeEvaluationFlow';
import { BikeOdometerStep, BikeRegStep, BikeYearStep } from './BikeOnboardingSteps';

interface BikeBrand {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string;
}

interface BikeModelItem {
  _id: string;
  brandId: string | BikeBrand;
  name: string;
  slug: string;
  imageUrl?: string;
  releaseYear?: number;
}

const OWNER_OPTIONS = ['1st Owner', '2nd Owner', '3rd Owner', '4+ Owners'];

const withLogoCacheBust = (url?: string, slug?: string) => {
  const base = url || `/brands/bikes/${slug}.svg`;
  return base.includes('?') ? base : `${base}?v=3`;
};

const BIKE_MODEL_CDN_ORIGIN = 'https://images.genietn.in';
const BIKE_MODEL_CDN_BASE = `${BIKE_MODEL_CDN_ORIGIN}/bikes/models`;

function resolveBikeModelImageUrl(model: BikeModelItem): string {
  const raw = (model.imageUrl || '').trim();
  const base = !raw
    ? `${BIKE_MODEL_CDN_BASE}/${model.slug}.jpg`
    : raw.startsWith('http://') || raw.startsWith('https://')
      ? raw
      : raw.startsWith('/bikes/models/')
        ? `${BIKE_MODEL_CDN_ORIGIN}${raw}`
        : `${BIKE_MODEL_CDN_BASE}/${model.slug}.jpg`;
  return base.includes('?') ? base : `${base}?v=11`;
}

const BikeModelThumb: React.FC<{ model: BikeModelItem; brand?: BikeBrand | null }> = ({ model, brand }) => {
  const [src, setSrc] = useState<string>(() => resolveBikeModelImageUrl(model));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(resolveBikeModelImageUrl(model));
    setFailed(false);
  }, [model._id, model.imageUrl, model.slug]);

  if (failed) {
    if (brand) {
      return (
        <img
          src={withLogoCacheBust(brand.logoUrl, brand.slug)}
          alt={brand.name}
          className="h-24 w-full rounded-xl bg-[#ffffff] object-contain p-2.5"
        />
      );
    }
    return (
      <div className="flex h-24 w-full items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
        <Bike className="h-7 w-7" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={model.name}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
      className="h-24 w-full rounded-xl bg-[#ffffff] object-contain p-1"
    />
  );
};

export const SellBikePage: React.FC = () => {
  const { user } = useAuth();
  const { location: savedLocation } = useUserLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [brands, setBrands] = useState<BikeBrand[]>([]);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [brandQuery, setBrandQuery] = useState('');
  const [globalModels, setGlobalModels] = useState<BikeModelItem[]>([]);
  const [searchingGlobalModels, setSearchingGlobalModels] = useState(false);

  const [selectedBrand, setSelectedBrand] = useState<BikeBrand | null>(null);
  const [models, setModels] = useState<BikeModelItem[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelQuery, setModelQuery] = useState('');

  const [selectedModel, setSelectedModel] = useState<BikeModelItem | null>(null);
  const [bikeStep, setBikeStep] = useState<'reg' | 'year' | 'odometer' | 'condition' | 'quote' | 'details' | 'contact'>('reg');
  const [manufacturingYear, setManufacturingYear] = useState('');
  const [bikeAnswers, setBikeAnswers] = useState<BikeConditionAnswers>(() => emptyBikeAnswers());
  const [bikeEstimate, setBikeEstimate] = useState<{ estimatedPrice: number; maxPrice: number; breakdown: Array<{ label: string; pct: number; amount: number }> } | null>(null);
  const [loadingEstimate, setLoadingEstimate] = useState(false);

  // Form fields
  const [purchasedDate, setPurchasedDate] = useState('');
  const [ownersCount, setOwnersCount] = useState('1st Owner');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [rcNumber, setRcNumber] = useState('');
  const [insuranceDetails, setInsuranceDetails] = useState('');
  const [kilometersDriven, setKilometersDriven] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<any | null>(null);

  // Auto-fill contact & location from logged-in profile or saved navbar location
  useEffect(() => {
    if (user) {
      if (user.fullName) setCustomerName((v) => v || user.fullName || '');
      if (user.phone) setPhone((v) => v || user.phone!.replace(/\D/g, '').slice(-10));
      if (user.email) setEmail((v) => v || user.email || '');
      const savedAddr = Array.isArray((user as any).addresses) ? (user as any).addresses[0] : null;
      if (savedAddr?.city) setCity((v) => v || savedAddr.city);
      if (savedAddr?.pincode) setPincode((v) => v || savedAddr.pincode);
    }
  }, [user]);

  useEffect(() => {
    if (!savedLocation) return;
    if (savedLocation.city) setCity((v) => v || savedLocation.city);
    if (savedLocation.pincode) setPincode((v) => v || savedLocation.pincode);
  }, [savedLocation]);

  useEffect(() => {
    let active = true;
    setLoadingBrands(true);
    apiClient
      .get('/bikes/brands')
      .then((res) => {
        if (!active) return;
        const list: BikeBrand[] = res.data?.data || [];
        setBrands(list);
        const paramBrand = searchParams.get('brand')?.trim().toLowerCase();
        if (paramBrand) {
          const found = list.find((b) => b.slug.toLowerCase() === paramBrand || b._id === paramBrand);
          if (found) openBrand(found);
        }
      })
      .catch(() => {
        if (active) setBrands([]);
      })
      .finally(() => {
        if (active) setLoadingBrands(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedModel || (bikeStep !== 'quote' && bikeStep !== 'details' && bikeStep !== 'contact')) return;
    let active = true;
    if (bikeStep === 'quote') setLoadingEstimate(true);
    apiClient
      .post('/bikes/estimate', {
        modelId: selectedModel._id,
        manufacturingYear,
        kilometersDriven,
        ownersCount,
        condition: {
          runsSmoothly: bikeAnswers.runsSmoothly,
          engineOpenedBefore: bikeAnswers.engineOpenedBefore,
          hasActiveWarranty: bikeAnswers.hasActiveWarranty,
          tyresCondition: bikeAnswers.tyresCondition,
          bodyCondition: bikeAnswers.bodyCondition,
          lightsCondition: bikeAnswers.lightsCondition,
          faults: bikeAnswers.faults,
        },
      })
      .then((res) => {
        if (active && res.data?.data?.estimatedPrice > 0) {
          setBikeEstimate(res.data.data);
        } else if (active) {
          setBikeEstimate(null);
        }
      })
      .catch(() => {
        if (active) setBikeEstimate(null);
      })
      .finally(() => {
        if (active) setLoadingEstimate(false);
      });
    return () => {
      active = false;
    };
  }, [selectedModel?._id, bikeStep, manufacturingYear, kilometersDriven, ownersCount]);

  useEffect(() => {
    const q = brandQuery.trim();
    if (selectedBrand || q.length < 2) {
      setGlobalModels([]);
      setSearchingGlobalModels(false);
      return;
    }
    let active = true;
    setSearchingGlobalModels(true);
    const timer = setTimeout(() => {
      apiClient
        .get(`/bikes/models/search?q=${encodeURIComponent(q)}`)
        .then((res) => {
          if (active) setGlobalModels(res.data?.data || []);
        })
        .catch(() => {
          if (active) setGlobalModels([]);
        })
        .finally(() => {
          if (active) setSearchingGlobalModels(false);
        });
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [brandQuery, selectedBrand]);

  const openBrand = async (b: BikeBrand) => {
    setSelectedBrand(b);
    setSelectedModel(null);
    setBikeStep('reg');
    setManufacturingYear('');
    setBikeAnswers(emptyBikeAnswers());
    setModelQuery('');
    setSearchParams({ brand: b.slug }, { replace: true });
    setLoadingModels(true);
    try {
      const res = await apiClient.get(`/bikes/brands/${b._id}/models`);
      setModels(res.data?.data?.models || []);
    } catch {
      setModels([]);
    } finally {
      setLoadingModels(false);
    }
  };

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    return q ? brands.filter((b) => b.name.toLowerCase().includes(q)) : brands;
  }, [brands, brandQuery]);

  const filteredModels = useMemo(() => {
    const q = modelQuery.trim().toLowerCase();
    return q ? models.filter((m) => m.name.toLowerCase().includes(q)) : models;
  }, [models, modelQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedBrand || !selectedModel) return;
    if (!purchasedDate.trim()) return setError('Please select the purchased date.');
    if (!ownersCount.trim()) return setError('Please select the number of owners.');
    if (!vehicleNumber.trim()) return setError('Please enter your vehicle registration number.');
    if (!customerName.trim()) return setError('Please enter your name.');
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) return setError('Please enter a valid 10-digit mobile number.');
    if (!city.trim()) return setError('Please enter your city.');

    setSubmitting(true);
    try {
      const conditionText = formatBikeConditionText(bikeAnswers);
      const combinedNotes = [conditionText, notes.trim() ? `[Customer Notes]\n${notes.trim()}` : '']
        .filter(Boolean)
        .join('\n\n');
      const res = await apiClient.post('/bikes/inquiries', {
        brandId: selectedBrand._id,
        modelId: selectedModel._id,
        purchasedDate: purchasedDate.trim(),
        ownersCount: ownersCount.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        rcNumber: rcNumber.trim().toUpperCase() || undefined,
        insuranceDetails: insuranceDetails.trim() || undefined,
        kilometersDriven: kilometersDriven.trim() || undefined,
        customerName: customerName.trim(),
        phone: digits,
        email: email.trim() || undefined,
        city: city.trim(),
        pincode: pincode.trim() || undefined,
        notes: combinedNotes || undefined,
      });
      setSubmitted(res.data?.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not submit bike inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <div className="surface p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink dark:text-white">Bike Inquiry Received!</h1>
          <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
            Inquiry Number: <strong className="font-mono text-ink dark:text-amber-300">{submitted.enquiryNumber}</strong>
            <br />
            Our bike valuation team will contact you on <strong className="font-mono">+91 {submitted.phone}</strong> with the best doorstep offer for your{' '}
            <strong>{submitted.brandName} {submitted.modelName}</strong> ({submitted.vehicleNumber}).
          </p>
          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                setSelectedBrand(null);
                setSelectedModel(null);
                setPurchasedDate('');
                setVehicleNumber('');
                setRcNumber('');
                setInsuranceDetails('');
                setKilometersDriven('');
                setNotes('');
              }}
              className="btn-gold px-6 py-3 text-sm font-bold"
            >
              Sell Another Bike
            </button>
            <Link to="/" className="btn-ghost px-6 py-3 text-sm font-bold">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
          <Bike className="h-3.5 w-3.5" /> Sell Your Bike &amp; Scooter
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink dark:text-white sm:text-3xl">
          {!selectedBrand
            ? 'Select your bike brand'
            : !selectedModel
              ? `Select your ${selectedBrand.name} model`
              : `${selectedBrand.name} ${selectedModel.name}`}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
          {!selectedBrand
            ? 'Choose your two-wheeler brand to see available models and request an instant quote.'
            : !selectedModel
              ? 'Pick your exact bike or scooter model.'
              : 'Enter your bike details below. Our team will reach out with a doorstep inspection & offer.'}
        </p>
      </div>

      {/* Step 1: Brand Grid & Deep Model Search */}
      {!selectedBrand && (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder="Search brand or model (e.g. Splendor, Activa, R15, Classic 350)"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
            />
          </div>

          {brandQuery.trim().length >= 2 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                <span>Matching Bike &amp; Scooter Models</span>
                {searchingGlobalModels && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              </div>
              {globalModels.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {globalModels.map((m) => {
                    const bObj = typeof m.brandId === 'object' ? m.brandId : brands.find((x) => x._id === m.brandId);
                    return (
                      <button
                        key={m._id}
                        type="button"
                        onClick={() => {
                          if (bObj) {
                            setSelectedBrand(bObj);
                            setSelectedModel(m);
                          }
                        }}
                        className="surface flex flex-col items-start justify-between gap-2.5 p-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:border-amber-400/70"
                      >
                        <BikeModelThumb model={m} brand={bObj} />
                        <div>
                          <div className="text-sm font-bold text-ink dark:text-white">{m.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-neutral-400">{bObj?.name || 'Bike'}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : !searchingGlobalModels ? (
                <p className="text-xs text-slate-500 dark:text-neutral-400">No models matched "{brandQuery.trim()}".</p>
              ) : null}
            </div>
          )}

          {loadingBrands ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading bike brands…
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filteredBrands.map((b) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => openBrand(b)}
                  className="surface group flex flex-col items-center justify-center gap-3 p-4 text-center transition-transform duration-150 hover:-translate-y-0.5 hover:border-amber-400/70"
                >
                  <img
                    src={withLogoCacheBust(b.logoUrl, b.slug)}
                    alt={`${b.name} logo`}
                    className="h-14 w-full rounded-xl bg-[#ffffff] object-contain p-1.5"
                  />
                  <span className="text-xs font-bold text-ink dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300">
                    {b.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Model Grid */}
      {selectedBrand && !selectedModel && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedBrand(null);
                setSearchParams({}, { replace: true });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> All Bike Brands
            </button>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={modelQuery}
                onChange={(e) => setModelQuery(e.target.value)}
                placeholder={`Search ${selectedBrand.name} model…`}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
              />
            </div>
          </div>

          {loadingModels ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading models…
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="surface p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
              No models matched your search.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filteredModels.map((m) => (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => {
                    setSelectedModel(m);
                    setBikeStep('reg');
                    setManufacturingYear('');
                    setBikeAnswers(emptyBikeAnswers());
                  }}
                  className="surface flex flex-col items-start justify-between gap-2.5 p-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:border-amber-400/70"
                >
                  <BikeModelThumb model={m} brand={selectedBrand} />
                  <div>
                    <div className="text-sm font-bold text-ink dark:text-white">{m.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-neutral-400">{selectedBrand.name}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3A: Registration Number */}
      {selectedBrand && selectedModel && bikeStep === 'reg' && (
        <BikeRegStep
          brandName={selectedBrand.name}
          modelName={selectedModel.name}
          vehicleNumber={vehicleNumber}
          onChange={setVehicleNumber}
          onBack={() => setSelectedModel(null)}
          onContinue={() => setBikeStep('year')}
        />
      )}

      {/* Step 3B: Year of Manufacturing */}
      {selectedBrand && selectedModel && bikeStep === 'year' && (
        <BikeYearStep
          brandName={selectedBrand.name}
          modelName={selectedModel.name}
          selectedYear={manufacturingYear}
          onSelect={(year) => {
            setManufacturingYear(year);
            if (/^\d{4}$/.test(year)) {
              setPurchasedDate(`${year}-01-01`);
            } else {
              setPurchasedDate('2004-01-01');
            }
            setBikeStep('odometer');
          }}
          onBack={() => setBikeStep('reg')}
        />
      )}

      {/* Step 3C: Odometer Reading */}
      {selectedBrand && selectedModel && bikeStep === 'odometer' && (
        <BikeOdometerStep
          brandName={selectedBrand.name}
          modelName={selectedModel.name}
          kilometersDriven={kilometersDriven}
          onChange={setKilometersDriven}
          onBack={() => setBikeStep('year')}
          onContinue={() => setBikeStep('condition')}
        />
      )}

      {/* Step 4: Bike Condition Evaluation */}
      {selectedBrand && selectedModel && bikeStep === 'condition' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setBikeStep('odometer')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Odometer ({selectedBrand.name} {selectedModel.name})
          </button>
          <BikeEvaluationFlow
            brandName={selectedBrand.name}
            modelName={selectedModel.name}
            answers={bikeAnswers}
            onChange={setBikeAnswers}
            onBack={() => setBikeStep('odometer')}
            onContinue={() => setBikeStep('quote')}
          />
        </div>
      )}

      {/* Step 4B: Bike Estimated Quote Screen (Right after Validation Check) */}
      {selectedBrand && selectedModel && bikeStep === 'quote' && (
        <div className="mx-auto max-w-2xl space-y-5 animate-fade-in">
          <button
            type="button"
            onClick={() => setBikeStep('condition')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Edit Condition ({selectedBrand.name} {selectedModel.name})
          </button>

          <div className="surface p-6 sm:p-8 space-y-5">
            {loadingEstimate ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-amber-500" /> Calculating your bike&apos;s exact offer…
              </div>
            ) : bikeEstimate && bikeEstimate.estimatedPrice > 0 ? (
              <>
                <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-amber-100/70 p-5 dark:border-amber-400/30 dark:from-amber-400/15 dark:to-amber-500/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Estimated Doorstep Offer · {selectedBrand.name} {selectedModel.name}
                  </p>
                  <p className="mt-1 text-4xl font-extrabold text-ink dark:text-white">
                    ₹{bikeEstimate.estimatedPrice.toLocaleString('en-IN')}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-neutral-300">
                    {manufacturingYear || '2024'} · {kilometersDriven ? `${kilometersDriven} km` : 'Standard KM'} · {vehicleNumber}
                  </p>
                </div>

                {bikeEstimate.breakdown.length > 0 && (
                  <div className="space-y-2 text-xs">
                    <p className="font-bold text-ink dark:text-white">Valuation Breakdown</p>
                    {bikeEstimate.breakdown.map((line, idx) => (
                      <div key={idx} className="flex items-center justify-between border-b border-slate-100 py-1.5 dark:border-neutral-800">
                        <span className="text-slate-600 dark:text-neutral-300">
                          {line.label} ({line.pct}%)
                        </span>
                        <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                          -₹{Math.abs(line.amount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl bg-slate-50 p-5 text-center dark:bg-neutral-900">
                <p className="text-base font-extrabold text-ink dark:text-white">Custom Doorstep Quote</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                  Our bike valuation specialist will share the highest instant offer for your {selectedBrand.name} {selectedModel.name} after reviewing your details.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setBikeStep('details')}
              className="btn-genie inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold"
            >
              Continue to Bike &amp; Contact Details <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Bike Details (Page 1 of Form) */}
      {selectedBrand && selectedModel && bikeStep === 'details' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setBikeStep('condition');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Edit Condition ({selectedBrand.name} {selectedModel.name})
            </button>
            <button
              type="button"
              onClick={() => setSelectedModel(null)}
              className="text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
            >
              Change Model
            </button>
          </div>

          {bikeEstimate && bikeEstimate.estimatedPrice > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-amber-100/70 p-4 dark:border-amber-400/30 dark:from-amber-400/15 dark:to-amber-500/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Estimated Doorstep Offer
                  </p>
                  <p className="text-2xl font-extrabold text-ink dark:text-white">
                    ₹{bikeEstimate.estimatedPrice.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-neutral-900 dark:text-neutral-300">
                  {manufacturingYear || '2024'} · {ownersCount} · {kilometersDriven ? `${kilometersDriven} km` : 'Standard KM'}
                </span>
              </div>
            </div>
          )}

          {buildBikeConditionSummary(bikeAnswers).length > 0 && (
            <div className="surface p-4 text-xs text-slate-600 dark:text-neutral-300">
              <p className="mb-1.5 font-bold text-ink dark:text-white">Condition Check Summary</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {buildBikeConditionSummary(bikeAnswers).map((g) => (
                  <div key={g.title}>
                    <span className="font-semibold text-amber-700 dark:text-amber-300">{g.title}:</span>
                    <ul className="mt-0.5 list-disc pl-4 space-y-0.5">
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              if (!purchasedDate.trim()) return setError('Please select the purchased date.');
              if (!ownersCount.trim()) return setError('Please select the number of owners.');
              if (!vehicleNumber.trim()) return setError('Please enter your vehicle registration number.');
              setBikeStep('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="surface p-6 sm:p-8 space-y-6"
          >
            <h2 className="text-base font-bold text-ink dark:text-white">Bike & Registration Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  Purchased Date *
                </label>
                <GenieDatePicker
                  value={purchasedDate}
                  onChange={setPurchasedDate}
                  placeholder="Select purchased date"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  Number of Owners *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {OWNER_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setOwnersCount(opt)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        ownersCount === opt
                          ? 'border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-400 dark:text-black'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  Vehicle Registration Number *
                </label>
                <input
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. TN 38 AB 1234"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  RC Number <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={rcNumber}
                    onChange={(e) => setRcNumber(e.target.value.toUpperCase())}
                    placeholder="Optional RC number"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 font-mono text-sm uppercase text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  Insurance Details <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <div className="relative">
                  <ShieldCheck className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={insuranceDetails}
                    onChange={(e) => setInsuranceDetails(e.target.value)}
                    placeholder="e.g. Valid till Dec 2027 / Expired"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  Kilometers Driven <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={kilometersDriven}
                  onChange={(e) => setKilometersDriven(e.target.value)}
                  placeholder="e.g. 18,500 km"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-gold inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold"
            >
              Continue to Contact Details <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Step 5: Contact Details (Next Page) */}
      {selectedBrand && selectedModel && bikeStep === 'contact' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setBikeStep('details');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Bike Details ({selectedBrand.name} {selectedModel.name})
            </button>
            <span className="rounded-full bg-amber-100 px-3 py-1 font-mono text-xs font-bold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">
              {vehicleNumber} · {ownersCount}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="surface p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="mb-4 text-base font-bold text-ink dark:text-white">Your Contact Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">Your Name *</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">Mobile Number *</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">City / Area *</label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Coimbatore"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                    Email <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-neutral-300">
                  Additional Notes <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any condition details, tyres, battery, or preferred pickup time…"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {submitting ? 'Submitting Inquiry…' : 'Submit Bike Inquiry'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
