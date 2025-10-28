import axios from 'axios';
import {
  Building,
  BuildingWithFloors,
  Floor,
  Unit,
  Renter,
  Lease,
  CreateBuildingRequest,
  UpdateBuildingRequest,
  CreateFloorRequest,
  UpdateFloorRequest,
  CreateUnitRequest,
  UpdateUnitRequest,
  CreateRenterRequest,
  UpdateRenterRequest,
  CreateLeaseRequest,
  UpdateLeaseRequest,
  ApiResponse,
  PaymentWithDetails,
  CollectPaymentRequest,
  GeneratePaymentsRequest,
  PaymentStats,
  Receipt,
  CarryoverHistory,
  Payment,
} from '../types';

// Create axios instance with base configuration
const api = axios.create({
  // Use relative path so Traefik/Next.js rewrite proxies to backend inside the container
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for debugging
api.interceptors.request.use((config) => {
  console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`, JSON.stringify(error.response?.data, null, 2));
    return Promise.reject(error);
  }
);

// Building API
export const buildingApi = {
  // Get all buildings
  getAll: async (): Promise<Building[]> => {
    const response = await api.get<ApiResponse<Building[]>>('/buildings');
    return response.data.data || [];
  },

  // Get building by ID
  getById: async (id: string): Promise<Building> => {
    const response = await api.get<ApiResponse<Building>>(`/buildings/${id}`);
    if (!response.data.data) {
      throw new Error('Building not found');
    }
    return response.data.data;
  },

  // Get building with floors and units
  getWithDetails: async (id: string): Promise<BuildingWithFloors> => {
    const response = await api.get<ApiResponse<BuildingWithFloors>>(`/buildings/${id}/details`);
    if (!response.data.data) {
      throw new Error('Building not found');
    }
    return response.data.data;
  },

  // Create new building
  create: async (data: CreateBuildingRequest): Promise<Building> => {
    const response = await api.post<ApiResponse<Building>>('/buildings', data);
    if (!response.data.data) {
      throw new Error('Failed to create building');
    }
    return response.data.data;
  },

  // Update building
  update: async (id: string, data: UpdateBuildingRequest): Promise<Building> => {
    const response = await api.put<ApiResponse<Building>>(`/buildings/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update building');
    }
    return response.data.data;
  },

  // Delete building
  delete: async (id: string): Promise<void> => {
    await api.delete(`/buildings/${id}`);
  },

  // Create complete building with floors and units (wizard)
  createComplete: async (data: {
    building: CreateBuildingRequest;
    floors: Array<{
      floor_number: number;
      name?: string;
      name_ar?: string;
      total_units: number;
      units: Array<{
        unit_number: string;
        unit_type: 'apartment' | 'shop' | 'office';
        unit_type_ar: string;
        area_sqm?: number;
        bedrooms?: number;
        bathrooms?: number;
        description?: string;
        description_ar?: string;
        position_x?: number;
        position_y?: number;
        width?: number;
        height?: number;
      }>;
    }>;
  }): Promise<BuildingWithFloors> => {
    const response = await api.post<ApiResponse<BuildingWithFloors>>('/buildings/create-complete', data);
    if (!response.data.data) {
      throw new Error('Failed to create complete building');
    }
    return response.data.data;
  },
};

// Floor API
export const floorApi = {
  // Get floors by building ID
  getByBuildingId: async (buildingId: string): Promise<Floor[]> => {
    const response = await api.get<ApiResponse<Floor[]>>(`/buildings/${buildingId}/floors`);
    return response.data.data || [];
  },

  // Create new floor
  create: async (data: CreateFloorRequest): Promise<Floor> => {
    const response = await api.post<ApiResponse<Floor>>('/floors', data);
    if (!response.data.data) {
      throw new Error('Failed to create floor');
    }
    return response.data.data;
  },

  // Update floor
  update: async (id: string, data: UpdateFloorRequest): Promise<Floor> => {
    const response = await api.put<ApiResponse<Floor>>(`/floors/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update floor');
    }
    return response.data.data;
  },

  // Delete floor
  delete: async (id: string): Promise<void> => {
    await api.delete(`/floors/${id}`);
  },
};

// Unit API
export const unitApi = {
  // Get units by floor ID
  getByFloorId: async (floorId: string): Promise<Unit[]> => {
    const response = await api.get<ApiResponse<Unit[]>>(`/floors/${floorId}/units`);
    return response.data.data || [];
  },

  // Create new unit
  create: async (data: CreateUnitRequest): Promise<Unit> => {
    const response = await api.post<ApiResponse<Unit>>('/units', data);
    if (!response.data.data) {
      throw new Error('Failed to create unit');
    }
    return response.data.data;
  },

  // Update unit
  update: async (id: string, data: UpdateUnitRequest): Promise<Unit> => {
    const response = await api.put<ApiResponse<Unit>>(`/units/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update unit');
    }
    return response.data.data;
  },

  // Delete unit
  delete: async (id: string): Promise<void> => {
    await api.delete(`/units/${id}`);
  },
};

// Renter API
export const renterApi = {
  // Get all renters
  getAll: async (): Promise<Renter[]> => {
    const response = await api.get<ApiResponse<Renter[]>>('/renters');
    if (!response.data.data) {
      throw new Error('Failed to fetch renters');
    }
    return response.data.data;
  },

  // Get renter by ID
  getById: async (id: string): Promise<Renter> => {
    const response = await api.get<ApiResponse<Renter>>(`/renters/${id}`);
    if (!response.data.data) {
      throw new Error('Failed to fetch renter');
    }
    return response.data.data;
  },

  // Create renter
  create: async (data: CreateRenterRequest): Promise<Renter> => {
    const response = await api.post<ApiResponse<Renter>>('/renters', data);
    if (!response.data.data) {
      throw new Error('Failed to create renter');
    }
    return response.data.data;
  },

  // Update renter
  update: async (id: string, data: UpdateRenterRequest): Promise<Renter> => {
    const response = await api.put<ApiResponse<Renter>>(`/renters/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update renter');
    }
    return response.data.data;
  },

  // Delete renter
  delete: async (id: string): Promise<void> => {
    await api.delete(`/renters/${id}`);
  },
};

// Lease API
export const leaseApi = {
  // Get all leases
  getAll: async (): Promise<Lease[]> => {
    const response = await api.get<ApiResponse<Lease[]>>('/leases');
    if (!response.data.data) {
      throw new Error('Failed to fetch leases');
    }
    return response.data.data;
  },

  // Get lease by ID
  getById: async (id: string): Promise<Lease> => {
    const response = await api.get<ApiResponse<Lease>>(`/leases/${id}`);
    if (!response.data.data) {
      throw new Error('Failed to fetch lease');
    }
    return response.data.data;
  },

  // Get leases by unit ID
  getByUnitId: async (unitId: string): Promise<Lease[]> => {
    const response = await api.get<ApiResponse<Lease[]>>(`/units/${unitId}/leases`);
    if (!response.data.data) {
      throw new Error('Failed to fetch unit leases');
    }
    return response.data.data;
  },

  // Get leases by renter ID
  getByRenterId: async (renterId: string): Promise<Lease[]> => {
    const response = await api.get<ApiResponse<Lease[]>>(`/renters/${renterId}/leases`);
    if (!response.data.data) {
      throw new Error('Failed to fetch renter leases');
    }
    return response.data.data;
  },

  // Create lease
  create: async (data: CreateLeaseRequest): Promise<Lease> => {
    const response = await api.post<ApiResponse<Lease>>('/leases', data);
    if (!response.data.data) {
      throw new Error('Failed to create lease');
    }
    return response.data.data;
  },

  // Update lease
  update: async (id: string, data: UpdateLeaseRequest): Promise<Lease> => {
    const response = await api.put<ApiResponse<Lease>>(`/leases/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update lease');
    }
    return response.data.data;
  },

  // Delete lease
  delete: async (id: string): Promise<void> => {
    await api.delete(`/leases/${id}`);
  },

  // Get available units
  getAvailableUnits: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/units/available');
    if (!response.data.data) {
      throw new Error('Failed to fetch available units');
    }
    return response.data.data;
  },

  // Get occupied units
  getOccupiedUnits: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/units/occupied');
    if (!response.data.data) {
      throw new Error('Failed to fetch occupied units');
    }
    return response.data.data;
  },

  // Contract API methods
  getContractData: async (leaseId: string): Promise<any> => {
    const response = await api.get<ApiResponse<any>>(`/leases/${leaseId}/contract/data`);
    if (!response.data.data) {
      throw new Error('Failed to fetch contract data');
    }
    return response.data.data;
  },

  downloadContractPDF: async (leaseId: string): Promise<Blob> => {
    const response = await api.get(`/leases/${leaseId}/contract/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },

  updateContract: async (leaseId: string, contractData: any): Promise<void> => {
    await api.put(`/leases/${leaseId}/contract`, { contract_data: contractData });
  },
};

// Payment API
export const paymentApi = {
  // Generate monthly payments
  generatePayments: async (data: GeneratePaymentsRequest): Promise<PaymentWithDetails[]> => {
    const response = await api.post<ApiResponse<PaymentWithDetails[]>>('/payments/generate', data);
    if (!response.data.data) {
      throw new Error('Failed to generate payments');
    }
    return response.data.data;
  },

  // Generate payments for all months in a lease
  generateAllLeasePayments: async (leaseId: string): Promise<Payment[]> => {
    const response = await api.post<ApiResponse<Payment[]>>(`/payments/generate-lease/${leaseId}`);
    if (!response.data.data) {
      throw new Error('Failed to generate lease payments');
    }
    return response.data.data;
  },

  // Collect cash payment
  collectPayment: async (data: CollectPaymentRequest): Promise<any> => {
    const response = await api.post<ApiResponse<any>>('/payments/collect', data);
    if (!response.data.data) {
      throw new Error('Failed to collect payment');
    }
    return response.data.data;
  },

  // Get all payments with filters (grouped by lease)
  getAllGrouped: async (filters?: {
    status?: string;
    month?: number;
    year?: number;
    building_id?: string;
  }): Promise<PaymentWithDetails[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.month) params.append('month', filters.month.toString());
    if (filters?.year) params.append('year', filters.year.toString());
    if (filters?.building_id) params.append('building_id', filters.building_id);

    const response = await api.get<ApiResponse<PaymentWithDetails[]>>(`/payments/grouped?${params.toString()}`);
    return response.data.data || [];
  },

  // Get all payments with filters (individual payments)
  getAll: async (filters?: {
    status?: string;
    month?: number;
    year?: number;
    building_id?: string;
  }): Promise<PaymentWithDetails[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.month) params.append('month', filters.month.toString());
    if (filters?.year) params.append('year', filters.year.toString());
    if (filters?.building_id) params.append('building_id', filters.building_id);

    const response = await api.get<ApiResponse<PaymentWithDetails[]>>(`/payments?${params.toString()}`);
    return response.data.data || [];
  },

  // Get payments due
  getPaymentsDue: async (month?: number, year?: number): Promise<PaymentWithDetails[]> => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());

    const response = await api.get<ApiResponse<PaymentWithDetails[]>>(`/payments/due?${params.toString()}`);
    return response.data.data || [];
  },

  // Get overdue payments
  getOverduePayments: async (): Promise<PaymentWithDetails[]> => {
    const response = await api.get<ApiResponse<PaymentWithDetails[]>>('/payments/overdue');
    return response.data.data || [];
  },

  // Get payment statistics
  getStats: async (month?: number, year?: number): Promise<PaymentStats> => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());

    const response = await api.get<ApiResponse<PaymentStats>>(`/payments/stats?${params.toString()}`);
    if (!response.data.data) {
      throw new Error('Failed to fetch payment statistics');
    }
    return response.data.data;
  },

  // Get payment dashboard data
  getDashboard: async (month?: number, year?: number): Promise<any> => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());

    const response = await api.get<ApiResponse<any>>(`/payments/dashboard?${params.toString()}`);
    if (!response.data.data) {
      throw new Error('Failed to fetch dashboard data');
    }
    return response.data.data;
  },

  // ===========================================
  // CARRYOVER SYSTEM API
  // ===========================================

  // Collect carryover payment using FIFO logic
  collectCarryoverPayment: async (data: {
    leaseId: string;
    amountPaid: number;
    collectorName: string;
    notes?: string;
  }): Promise<{
    appliedPayments: Array<{paymentId: string, appliedAmount: number, isFullyPaid: boolean}>;
    remainingAmount: number;
    receipts: Receipt[];
  }> => {
    try {
      const response = await api.post<ApiResponse<any>>('/payments/collect-carryover', data, {
        timeout: 30000 // 30 second timeout
      });
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || 'Failed to collect carryover payment');
      }
      return response.data.data;
    } catch (error: any) {
      console.error('Carryover payment error:', error);
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout - please try again');
      }
      throw new Error(error.response?.data?.message || error.message || 'Failed to collect carryover payment');
    }
  },

  // Get carryover breakdown for a specific payment
  getCarryoverBreakdown: async (paymentId: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/payments/${paymentId}/carryover-breakdown`);
    return response.data.data || [];
  },

  // Get carryover history for a payment
  getCarryoverHistory: async (paymentId: string): Promise<CarryoverHistory[]> => {
    const response = await api.get<ApiResponse<CarryoverHistory[]>>(`/payments/${paymentId}/carryover-history`);
    return response.data.data || [];
  },

  // Get receipt by ID
  getReceiptById: async (receiptId: string): Promise<Receipt> => {
    const response = await api.get<ApiResponse<Receipt>>(`/receipts/${receiptId}`);
    if (!response.data.data) {
      throw new Error('Failed to fetch receipt');
    }
    return response.data.data;
  },

  // Get lease summary with carryover information
  getLeaseSummary: async (leaseId: string): Promise<{
    lease_id: string;
    renter_info: {
      name: string;
      name_ar: string;
      unit_number: string;
      building_name: string;
      building_name_ar: string;
    };
    financial_summary: {
      total_due: number;
      total_paid: number;
      total_balance: number;
      total_carryover: number;
      total_penalty: number;
      collection_rate: number;
    };
    payment_counts: {
      total_payments: number;
      paid_payments: number;
      overdue_payments: number;
      partial_payments: number;
    };
    payments: Payment[];
  }> => {
    const response = await api.get<ApiResponse<any>>(`/payments/lease/${leaseId}/summary`);
    if (!response.data.data) {
      throw new Error('Failed to fetch lease summary');
    }
    return response.data.data;
  },
};

// Receipt API
export const receiptApi = {
  // Get receipt by ID
  getById: async (id: string): Promise<Receipt> => {
    const response = await api.get<ApiResponse<Receipt>>(`/receipts/${id}`);
    if (!response.data.data) {
      throw new Error('Failed to fetch receipt');
    }
    return response.data.data;
  },
};

// Health check
export const healthApi = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
