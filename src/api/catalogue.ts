import { apiClient } from './client';
import {
  Brand,
  SmartphoneModel,
  Banner,
  AppPopup,
  CustomerReview,
  RefurbishedProduct,
  ModelWithVariants,
  DeviceVariant,
} from '../types';

const TAMIL_SELL_REVIEWS_FALLBACK: CustomerReview[] = [
  {
    _id: 'rev-s-1',
    customerName: 'Karthik Subramanian',
    city: 'Chennai',
    rating: 5,
    deviceModel: 'iPhone 13 Pro (128GB)',
    amount: 47500,
    comment: 'Sold my iPhone in less than 3 hours from booking. The collection executive tested the screen and transferred ₹47,500 instantly to my Google Pay before stepping out!',
    date: 'Yesterday',
  },
  {
    _id: 'rev-s-2',
    customerName: 'Divya Natarajan',
    city: 'Coimbatore',
    rating: 5,
    deviceModel: 'Samsung Galaxy S22 Ultra',
    amount: 42000,
    comment: 'Local shops offered only ₹34k citing minor edge wear. Genie gave an indicative estimate of ₹44k and paid ₹42k after physical check. Truly transparent pricing!',
    date: '2 days ago',
  },
  {
    _id: 'rev-s-3',
    customerName: 'Senthil Kumar',
    city: 'Madurai',
    rating: 5,
    deviceModel: 'OnePlus 10 Pro',
    amount: 26000,
    comment: 'Free doorstep pickup was on exact time. Data erasure certificate gave me complete peace of mind before handing the device over. 10/10 service!',
    date: '4 days ago',
  },
  {
    _id: 'rev-s-4',
    customerName: 'Priya Balasubramanian',
    city: 'Trichy',
    rating: 5,
    deviceModel: 'iPhone 14 Plus (128GB)',
    amount: 39500,
    comment: 'Booked the pickup slot during lunch and the agent arrived at my home by evening. Received the full ₹39,500 via UPI before handing over the phone.',
    date: '5 days ago',
  },
  {
    _id: 'rev-s-5',
    customerName: 'Vigneshwaran Ravi',
    city: 'Salem',
    rating: 5,
    deviceModel: 'Vivo X100 Pro (256GB)',
    amount: 45000,
    comment: 'Didn’t expect doorstep pickup in Salem to be this quick! Zero bargaining at the door—the price shown online was paid in full after a 2-minute check.',
    date: '1 week ago',
  },
  {
    _id: 'rev-s-6',
    customerName: 'Anitha Rajendran',
    city: 'Tirunelveli',
    rating: 5,
    deviceModel: 'Redmi Note 13 Pro+ 5G',
    amount: 18500,
    comment: 'First time selling my old phone online and it felt completely safe. Verified executive, full factory reset right in front of me, and instant bank transfer.',
    date: '1 week ago',
  },
  {
    _id: 'rev-s-7',
    customerName: 'Praveen Murugan',
    city: 'Erode',
    rating: 5,
    deviceModel: 'Realme GT 6T (256GB)',
    amount: 21000,
    comment: 'Already used Genie twice in our family. Better payout than every local store in Erode and zero hassle waiting days for confirmation.',
    date: '2 weeks ago',
  },
];

export const catalogueApi = {
  getBanners: async (): Promise<Banner[]> => {
    const { banners } = await catalogueApi.getBannersConfig();
    return banners;
  },

  getBannersConfig: async (): Promise<{ banners: Banner[]; autoSwipeSeconds: number }> => {
    try {
      const res = await apiClient.get('/catalogue/banners');
      const sec = res.data?.settings?.autoSwipeSeconds;
      return {
        banners: res.data?.data || [],
        autoSwipeSeconds: typeof sec === 'number' && Number.isFinite(sec) ? sec : 5,
      };
    } catch {
      return { banners: [], autoSwipeSeconds: 5 };
    }
  },

  /** Brands; with a category (phone / laptop / tablet / tv) only the brands that sell that kind of device. */
  getBrands: async (category?: string): Promise<Brand[]> => {
    const res = await apiClient.get('/catalogue/brands', { params: category ? { category } : undefined });
    return res.data?.data || [];
  },

  /** Models of a brand, each with its "Get up to" `maxPrice`. Optional category filter. */
  getModelsByBrand: async (brandId: string, category?: string): Promise<SmartphoneModel[]> => {
    const res = await apiClient.get(`/catalogue/brands/${brandId}/models`, {
      params: category ? { category } : undefined,
    });
    const models: SmartphoneModel[] = res.data?.data || [];
    // Keep the curated list order (displayOrder) even if an older API sorts differently;
    // models without a position keep their API order after the listed ones.
    return models
      .map((m, i) => ({ m, i }))
      .sort((a, b) => (a.m.displayOrder ?? 1e9) - (b.m.displayOrder ?? 1e9) || a.i - b.i)
      .map(({ m }) => m);
  },

  /** Model + its variants, each variant carrying its top-condition `price`. */
  getModelWithVariants: async (modelId: string): Promise<ModelWithVariants | null> => {
    const res = await apiClient.get(`/catalogue/models/${modelId}`);
    const data = res.data?.data;
    if (!data?.model) return null;
    const base = Number(data.model.basePrice) || 0;
    const variants: DeviceVariant[] = (data.variants || []).map((v: any) => ({
      _id: v._id,
      capacity: v.capacity,
      ram: v.ram,
      storage: v.storage,
      priceModifier: Number(v.priceModifier) || 0,
      price: typeof v.price === 'number' ? v.price : base + (Number(v.priceModifier) || 0),
    }));
    const prices = variants.length ? variants.map((v) => v.price as number) : [base];
    return {
      model: data.model,
      variants,
      maxPrice: data.maxPrice ?? Math.max(...prices),
      minPrice: data.minPrice ?? Math.min(...prices),
    };
  },

  calculateEstimate: async (
    payload: any
  ): Promise<{ indicativeValuation: number; basePrice?: number; valuation?: any; disclaimer?: string; breakdown?: any[] }> => {
    const res = await apiClient.post('/catalogue/estimate', payload);
    const data = res.data?.data;
    const valuation = data?.valuation;
    const quote = valuation?.finalCalculatedAmount ?? data?.finalPrice ?? 0;
    return {
      indicativeValuation: quote,
      basePrice: valuation?.basePrice ?? data?.basePrice,
      valuation: valuation || data,
      disclaimer: data?.disclaimer,
      breakdown: valuation?.breakdown,
    };
  },

  getRefurbishedProducts: async (category?: string): Promise<RefurbishedProduct[]> => {
    const res = await apiClient.get('/catalogue/refurbished', {
      params: category ? { category } : undefined,
    });
    return res.data?.data || [];
  },

  getReviews: async (type: 'sell' | 'buy' = 'sell'): Promise<CustomerReview[]> => {
    try {
      const res = await apiClient.get('/catalogue/reviews', { params: { type } });
      const raw = res.data?.data || [];
      const normalized: CustomerReview[] = raw.map((r: any) => ({
        ...r,
        _id: r._id || r.id,
        customerName: r.customerName || r.name || 'Verified Customer',
        comment: r.comment || r.quote || '',
        deviceModel: r.deviceModel || r.device || 'Smart Device',
        rating: r.rating || 5,
        city: r.city || 'Tamil Nadu',
        amount: r.amount,
        date: r.date,
        verified: r.verified !== false,
      }));
      if (type === 'sell' && normalized.length < 6) {
        return TAMIL_SELL_REVIEWS_FALLBACK;
      }
      return normalized;
    } catch {
      return type === 'sell' ? TAMIL_SELL_REVIEWS_FALLBACK : [];
    }
  },

  getAppPopup: async (): Promise<AppPopup | null> => {
    try {
      const res = await apiClient.get('/catalogue/popup');
      const raw = res.data?.data;
      if (!raw) return null;
      return {
        ...raw,
        description: raw.description ?? raw.subtitle ?? '',
        ctaText: raw.ctaText ?? raw.popupActionText ?? undefined,
        ctaLink: raw.ctaLink ?? raw.popupActionUrl ?? raw.linkUrl ?? undefined,
      };
    } catch {
      return null;
    }
  },

  createOrderInvoice: async (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    shippingAddress: string;
    addressTag?: string;
    productId?: string;
    productName: string;
    brand: string;
    storage?: string;
    color?: string;
    grade?: string;
    quantity: number;
    unitPrice: number;
    totalAmount: number;
    paymentMethod?: string;
  }): Promise<any> => {
    const res = await apiClient.post('/catalogue/orders', payload);
    return res.data?.data;
  },
};

