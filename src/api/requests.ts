import { apiClient } from './client';
import { BuybackRequest, Address } from '../types';

export interface SubmitBuybackPayload {
  device: {
    brand: string;
    modelName: string;
    variant: string;
  };
  conditions: any;
  pickupAddress: Address;
  scheduledPickupDate: string;
  preferredTimeWindow: string;
  indicativeValuation: number;
  paymentDetails?: {
    paymentMethod: 'UPI' | 'BANK_TRANSFER' | 'INSTANT_CASH';
    upiId?: string;
    bankAccount?: {
      accountNumber: string;
      ifscCode: string;
      bankName?: string;
    };
  };
}

export const requestApi = {
  submitBuybackRequest: async (payload: SubmitBuybackPayload): Promise<BuybackRequest> => {
    const res = await apiClient.post('/requests', payload);
    const data = res.data?.data || {};
    return {
      ...data,
      confirmationEmailSent: res.data?.confirmationEmailSent,
      confirmationEmail: res.data?.confirmationEmail,
    };
  },

  getMyRequests: async (): Promise<BuybackRequest[]> => {
    try {
      const res = await apiClient.get('/requests/my');
      return res.data?.data || [];
    } catch {
      return [];
    }
  },

  getRequestById: async (id: string): Promise<BuybackRequest | null> => {
    try {
      const res = await apiClient.get(`/requests/my/${id}`);
      return res.data?.data || null;
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403 || status === 404) {
        try {
          const pub = await apiClient.get(`/requests/track/${encodeURIComponent(id.trim())}`);
          return pub.data?.data || null;
        } catch (pubErr: any) {
          if (pubErr?.response?.status === 404 || pubErr?.response?.status === 400) return null;
          throw pubErr;
        }
      }
      throw err;
    }
  },
};

