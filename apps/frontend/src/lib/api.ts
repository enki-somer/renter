import axios from 'axios';
import {
  Building,
  BuildingWithFloors,
  Floor,
  Unit,
  Renter,
  Lease,
  OccupiedUnit,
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
  Collector,
  CreateCollectorRequest,
  UpdateCollectorRequest,
  AssignBuildingsRequest,
  Owner,
  RecordCollectionRequest,
  RecordInsurancePaymentRequest,
  CollectorDashboardResponse,
  PaymentReceipt,
  ExpenseReceipt,
  UnitWithRenter,
  Payment,
  UnitInsuranceWithDetails,
  InsuranceSummary,
  PaymentStatus,
  InsuranceStatus,
  DepositToOwnerRequest,
  DepositBuildingInsurancesRequest,
  ReturnToTenantRequest,
  OwnerAdvance,
  OwnerAdvanceSettlement,
  CreateAdvanceRequest,
  UpdateAdvanceRequest,
  SettleAdvanceRequest,
  AdvanceSummary,
  TenantDashboard,
  TenantPaymentHistory,
  BuildingRule,
} from '../types';

// Create axios instance with base configuration
const api = axios.create({
  // Use relative path so Next.js rewrite proxies to backend
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for cookies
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
    const url = error.config?.url || '';
    const isAuthCheck = url.includes('/auth/me');
    const isLoginAttempt = url.includes('/auth/login');
    
    // Don't log errors for auth checks, login attempts, or expected user errors (400s)
    // These are handled by the UI components
    const isExpectedError = isAuthCheck || isLoginAttempt || (error.response?.status >= 400 && error.response?.status < 500);
    if (!isExpectedError) {
      console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`, JSON.stringify(error.response?.data, null, 2));
    }
    
    // Mark 400 errors as silent to prevent React Query from logging them
    if (error.response?.status >= 400 && error.response?.status < 500) {
      (error as any)._silent = true;
    }
    
    // Handle 401 errors - redirect to login (but not for /auth/me calls or login attempts)
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      // Don't redirect if we're checking auth status, attempting login, or already on login page
      if (!isAuthCheck && !isLoginAttempt && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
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
  getByFloorId: async (floorId: string, availableOnly: boolean = false): Promise<Unit[]> => {
    const params = new URLSearchParams();
    if (availableOnly) {
      params.append('available_only', 'true');
    }
    const queryString = params.toString();
    const url = `/floors/${floorId}/units${queryString ? `?${queryString}` : ''}`;
    const response = await api.get<ApiResponse<Unit[]>>(url);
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

  // Cancel lease preview
  getCancelPreview: async (id: string, date?: string): Promise<any> => {
    const params = date ? `?date=${date}` : '';
    const response = await api.get<ApiResponse<any>>(`/leases/${id}/cancel-preview${params}`);
    if (!response.data.data) throw new Error('Failed to fetch cancel preview');
    return response.data.data;
  },

  // Cancel lease with refund
  cancel: async (id: string, data: any): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(`/leases/${id}/cancel`, data);
    if (!response.data.data) throw new Error('Failed to cancel lease');
    return response.data.data;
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
  getOccupiedUnits: async (): Promise<OccupiedUnit[]> => {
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

// Contract API
export const contractApi = {
  getHTML: async (leaseId: string, version?: 'filled' | 'edited'): Promise<string> => {
    const versionParam = version ? `?version=${version}` : '';
    const response = await api.get(`/contracts/${leaseId}/html${versionParam}`, {
      responseType: 'text',
    });
    return response.data;
  },

  saveHTML: async (leaseId: string, html: string): Promise<void> => {
    await api.put(`/contracts/${leaseId}/html`, { html });
  },

  generateHTML: async (leaseId: string): Promise<string> => {
    const response = await api.post<ApiResponse<{ html: string }>>(`/contracts/${leaseId}/generate`);
    if (!response.data.data) {
      throw new Error('Failed to generate contract HTML');
    }
    return response.data.data.html;
  },

  getPDF: async (leaseId: string): Promise<Blob> => {
    const response = await api.get(`/contracts/${leaseId}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getPDFPreview: async (leaseId: string): Promise<string> => {
    const response = await api.get<ApiResponse<{ pdf: string }>>(`/contracts/${leaseId}/pdf/preview`);
    if (!response.data.data) {
      throw new Error('Failed to generate PDF preview');
    }
    return response.data.data.pdf;
  },

  getVariables: async (leaseId: string): Promise<any> => {
    const response = await api.get<ApiResponse<any>>(`/contracts/${leaseId}/variables`);
    if (!response.data.data) {
      throw new Error('Failed to fetch contract variables');
    }
    return response.data.data;
  },

  getBuildingPreviewHTML: async (buildingId: string): Promise<string> => {
    const response = await api.get(`/contracts/building/${buildingId}/preview`, {
      responseType: 'text',
    });
    return response.data;
  },
};


// Health check
export const healthApi = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

// Collector API
export const collectorApi = {
  // Get all collectors with optional month/year filter
  getAll: async (month?: number, year?: number): Promise<Collector[]> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/collectors${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<Collector[]>>(url);
    return response.data.data || [];
  },

  // Create new collector
  create: async (data: CreateCollectorRequest): Promise<Collector> => {
    const response = await api.post<ApiResponse<Collector>>('/collectors', data);
    if (!response.data.data) {
      throw new Error('Failed to create collector');
    }
    return response.data.data;
  },

  // Get collector by ID
  getById: async (id: string, month?: number, year?: number): Promise<Collector> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/collectors/${id}${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<Collector>>(url);
    if (!response.data.data) {
      throw new Error('Collector not found');
    }
    return response.data.data;
  },

  // Update collector
  update: async (id: string, data: UpdateCollectorRequest): Promise<Collector> => {
    const response = await api.put<ApiResponse<Collector>>(`/collectors/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update collector');
    }
    return response.data.data;
  },

  // Delete collector
  delete: async (id: string): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/collectors/${id}`);
  },

  // Assign buildings to collector
  assignBuildings: async (collectorId: string, buildingIds: string[]): Promise<Collector> => {
    const response = await api.post<ApiResponse<Collector>>(
      `/collectors/${collectorId}/buildings`,
      { building_ids: buildingIds }
    );
    if (!response.data.data) {
      throw new Error('Failed to assign buildings');
    }
    return response.data.data;
  },

  // Unassign building from collector
  unassignBuilding: async (collectorId: string, buildingId: string): Promise<Collector> => {
    const response = await api.delete<ApiResponse<Collector>>(
      `/collectors/${collectorId}/buildings/${buildingId}`
    );
    if (!response.data.data) {
      throw new Error('Failed to unassign building');
    }
    return response.data.data;
  },

  // Get collector statistics
  getStats: async (collectorId: string, month?: number, year?: number): Promise<{
    total_collections_amount: number;
    total_collections_count: number;
  }> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/collectors/${collectorId}/stats${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<{
      total_collections_amount: number;
      total_collections_count: number;
    }>>(url);
    if (!response.data.data) {
      throw new Error('Failed to get collector stats');
    }
    return response.data.data;
  },

  // Get current collector's units
  getMyUnits: async (month?: number, year?: number): Promise<UnitWithRenter[]> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/collectors/me/units${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<UnitWithRenter[]>>(url);
    return response.data.data || [];
  },

  // Get current collector's dashboard
  getMyDashboard: async (month?: number, year?: number): Promise<CollectorDashboardResponse> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/collectors/me/dashboard${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<CollectorDashboardResponse>>(url);
    if (!response.data.data) {
      throw new Error('Failed to get dashboard');
    }
    return response.data.data;
  },

  // Record a payment collection
  recordCollection: async (data: RecordCollectionRequest): Promise<{
    payment: any;
    receipt: PaymentReceipt;
    transaction_id: string;
  }> => {
    const response = await api.post<ApiResponse<{
      payment: any;
      receipt: PaymentReceipt;
      transaction_id: string;
    }>>('/collectors/me/collections', data);
    if (!response.data.data) {
      throw new Error('Failed to record collection');
    }
    return response.data.data;
  },

  // Record admin collection (supports advance payments)
  recordAdminCollection: async (data: RecordCollectionRequest): Promise<{
    payment: any;
    receipt: PaymentReceipt;
    transaction_id: string;
    future_payments?: any[];
  }> => {
    const response = await api.post<ApiResponse<{
      payment: any;
      receipt: PaymentReceipt;
      transaction_id: string;
      future_payments?: any[];
    }>>('/admin/collections', data);
    if (!response.data.data) {
      throw new Error('Failed to record collection');
    }
    return response.data.data;
  },

  // Record insurance payment (admin only)
  recordInsurancePayment: async (data: RecordInsurancePaymentRequest): Promise<{
    payment: any;
    receipt: PaymentReceipt;
    transaction_id: string;
  }> => {
    const response = await api.post<ApiResponse<{
      payment: any;
      receipt: PaymentReceipt;
      transaction_id: string;
    }>>('/collectors/admin/insurance-payment', data);
    if (!response.data.data) {
      throw new Error('Failed to record insurance payment');
    }
    return response.data.data;
  },

  // Get receipts for a lease
  getReceiptsByLease: async (leaseId: string): Promise<PaymentReceipt[]> => {
    const response = await api.get<ApiResponse<PaymentReceipt[]>>(`/collectors/me/receipts/${leaseId}`);
    return response.data.data || [];
  },

  // Admin methods
  // Get all receipts for a collector
  getCollectorReceipts: async (collectorId: string, month?: number, year?: number): Promise<any[]> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/admin/collectors/${collectorId}/receipts${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get all receipts from all collectors (admin only)
  getAllCollectorReceipts: async (month?: number, year?: number, collectorId?: string): Promise<any[]> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    if (collectorId) params.append('collectorId', collectorId);
    
    const queryString = params.toString();
    const url = `/admin/collectors/receipts${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get expenses for a collector grouped by building
  getCollectorExpenses: async (collectorId: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/admin/collectors/${collectorId}/expenses`);
    return response.data.data || [];
  },

  // Get activity log for a collector
  getCollectorActivities: async (collectorId: string, month?: number, year?: number): Promise<any[]> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/admin/collectors/${collectorId}/activities${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get building-level statistics for a collector
  getCollectorBuildingStats: async (collectorId: string, month?: number, year?: number): Promise<any[]> => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = `/admin/collectors/${collectorId}/buildings/stats${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get all complaints (for collector)
  getComplaints: async (status?: string): Promise<any[]> => {
    const params = status ? `?status=${status}` : '';
    const response = await api.get<ApiResponse<any[]>>(`/admin/complaints${params}`);
    return response.data.data || [];
  },

  // Resolve complaint
  resolveComplaint: async (id: string): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/complaints/${id}/resolve`);
    return response.data.data;
  },

  // Update complaint status
  updateComplaintStatus: async (id: string, status: string): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/complaints/${id}/update-status`, { status });
    return response.data.data;
  },
};

// Expense API
export const expenseApi = {
  // Upload expense receipt
  uploadExpense: async (formData: FormData): Promise<ExpenseReceipt> => {
    const response = await api.post<ApiResponse<ExpenseReceipt>>(
      '/collectors/me/expenses',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    if (!response.data.data) {
      throw new Error('Failed to upload expense');
    }
    return response.data.data;
  },

  // Get collector's expenses
  getMyExpenses: async (): Promise<ExpenseReceipt[]> => {
    const response = await api.get<ApiResponse<ExpenseReceipt[]>>('/collectors/me/expenses');
    return response.data.data || [];
  },

  // Admin: Approve expense
  approveExpense: async (id: string, reviewNotes?: string): Promise<ExpenseReceipt> => {
    const response = await api.put<ApiResponse<ExpenseReceipt>>(
      `/admin/expenses/${id}/approve`,
      { review_notes: reviewNotes || undefined }
    );
    if (!response.data.data) {
      throw new Error('Failed to approve expense');
    }
    return response.data.data;
  },

  // Admin: Reject expense
  rejectExpense: async (id: string, reviewNotes?: string): Promise<ExpenseReceipt> => {
    const response = await api.put<ApiResponse<ExpenseReceipt>>(
      `/admin/expenses/${id}/reject`,
      { review_notes: reviewNotes || undefined }
    );
    if (!response.data.data) {
      throw new Error('Failed to reject expense');
    }
    return response.data.data;
  },
};

// Payment API
export const paymentApi = {
  // Get payments by renter ID
  getByRenterId: async (renterId: string): Promise<Payment[]> => {
    const response = await api.get<ApiResponse<Payment[]>>(`/renters/${renterId}/payments`);
    return response.data.data || [];
  },
  // Get receipts by renter ID
  getReceiptsByRenterId: async (renterId: string): Promise<PaymentReceipt[]> => {
    const response = await api.get<ApiResponse<PaymentReceipt[]>>(`/renters/${renterId}/receipts`);
    return response.data.data || [];
  },
};

// Owner API
export const ownerApi = {
  // Get all owners
  getAll: async (): Promise<Owner[]> => {
    const response = await api.get<ApiResponse<Owner[]>>('/owners');
    return response.data.data || [];
  },

  // Get owner by ID
  getById: async (id: string): Promise<Owner> => {
    const response = await api.get<ApiResponse<Owner>>(`/owners/${id}`);
    if (!response.data.data) {
      throw new Error('Owner not found');
    }
    return response.data.data;
  },

  // Create owner
  create: async (data: {
    name: string;
    phone?: string;
    username: string;
    password: string;
    national_id?: string;
    documents?: { name: string; data: string; mime_type: string }[];
  }): Promise<Owner> => {
    try {
      const response = await api.post<ApiResponse<Owner>>('/owners', data);
      if (!response.data.data) {
        throw new Error('Failed to create owner');
      }
      return response.data.data;
    } catch (error: any) {
      // Re-throw the error so React Query can handle it
      // The error is already handled gracefully in the mutation's onError
      throw error;
    }
  },

  // Update owner
  update: async (id: string, data: {
    name?: string;
    phone?: string;
    username?: string;
    password?: string;
    status?: 'active' | 'inactive';
    national_id?: string;
    documents?: { name: string; data: string; mime_type: string }[];
  }): Promise<Owner> => {
    const response = await api.put<ApiResponse<Owner>>(`/owners/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update owner');
    }
    return response.data.data;
  },

  // Delete owner
  delete: async (id: string): Promise<void> => {
    await api.delete(`/owners/${id}`);
  },

  // Link owner to building
  linkToBuilding: async (ownerId: string, buildingId: string, areaSqm: number, isVisible?: boolean): Promise<void> => {
    await api.post(`/owners/${ownerId}/buildings`, {
      building_id: buildingId,
      owner_area_sqm: areaSqm,
      is_visible: isVisible !== undefined ? isVisible : true,
    });
  },

  // Unlink owner from building
  unlinkFromBuilding: async (ownerId: string, buildingId: string): Promise<void> => {
    await api.delete(`/owners/${ownerId}/buildings/${buildingId}`);
  },

  // Update owner's area and visibility in building
  updateBuildingArea: async (ownerId: string, buildingId: string, areaSqm: number, isVisible?: boolean): Promise<void> => {
    await api.put(`/owners/${ownerId}/buildings/${buildingId}`, {
      owner_area_sqm: areaSqm,
      ...(isVisible !== undefined && { is_visible: isVisible }),
    });
  },

  // Get owner's buildings
  getBuildings: async (ownerId: string) => {
    const response = await api.get<ApiResponse<any[]>>(`/owners/${ownerId}/buildings`);
    return response.data.data || [];
  },

  // Get current owner's dashboard
  getMyDashboard: async (month?: number, year?: number, buildingId?: string) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    if (buildingId) params.append('buildingId', buildingId);
    
    const queryString = params.toString();
    const url = `/owners/me/dashboard${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any>>(url);
    if (!response.data.data) {
      throw new Error('Failed to get dashboard');
    }
    return response.data.data;
  },

  // Get building details for current owner
  getBuildingDetails: async (buildingId: string) => {
    const response = await api.get<ApiResponse<any>>(`/owners/me/buildings/${buildingId}/details`);
    if (!response.data.data) {
      throw new Error('Building not found');
    }
    return response.data.data;
  },

  // Get audit trail for current owner
  getAuditTrail: async (month?: number, year?: number, buildingId?: string) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    if (buildingId) params.append('buildingId', buildingId);
    
    const queryString = params.toString();
    const url = `/owners/me/audit-trail${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get financial summary for current owner (all buildings if buildingId not provided)
  getFinancialSummary: async (month?: number, year?: number, buildingId?: string) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    if (buildingId) params.append('buildingId', buildingId);
    
    const queryString = params.toString();
    const url = `/owners/me/financial-summary${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any>>(url);
    if (!response.data.data) {
      throw new Error('Failed to get financial summary');
    }
    return response.data.data;
  },

  // Get total financial summary across all buildings
  getTotalFinancialSummary: async (month?: number, year?: number) => {
    return ownerApi.getFinancialSummary(month, year);
  },

  // Get payment receipts for current owner
  getReceipts: async (month?: number, year?: number, buildingId?: string) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    if (buildingId) params.append('buildingId', buildingId);
    
    const queryString = params.toString();
    const url = `/owners/me/receipts${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get expense receipts for current owner
  getExpenseReceipts: async (month?: number, year?: number, buildingId?: string) => {
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', month.toString());
    if (year !== undefined) params.append('year', year.toString());
    if (buildingId) params.append('buildingId', buildingId);
    
    const queryString = params.toString();
    const url = `/owners/me/expense-receipts${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  // Get renters for current owner
  getRenters: async (buildingId?: string) => {
    const params = new URLSearchParams();
    if (buildingId) params.append('buildingId', buildingId);
    
    const queryString = params.toString();
    const url = `/owners/me/renters${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<ApiResponse<any[]>>(url);
    return response.data.data || [];
  },

  getMyProfile: async (): Promise<Record<string, unknown>> => {
    const response = await api.get<ApiResponse<Record<string, unknown>>>('/owners/me/profile');
    if (!response.data.data) {
      throw new Error('Failed to get profile');
    }
    return response.data.data as Record<string, unknown>;
  },

  updateMyProfile: async (formData: FormData): Promise<Record<string, unknown>> => {
    const response = await api.put<ApiResponse<Record<string, unknown>>>(
      '/owners/me/profile',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    if (!response.data.data) {
      throw new Error('Failed to update profile');
    }
    return response.data.data as Record<string, unknown>;
  },

  changeMyPassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.put('/owners/me/password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
};

// Auth API
export const authApi = {
  // Login
  login: async (emailOrPhone: string, password: string) => {
    const response = await api.post<ApiResponse<{ user: any }>>('/auth/login', {
      email_or_phone: emailOrPhone,
      password,
    });
    return response.data.data;
  },

  // Logout
  logout: async () => {
    await api.post('/auth/logout');
  },

  // Get current user
  getMe: async () => {
    try {
      const response = await api.get<ApiResponse<{ user: any }>>('/auth/me');
      return response.data.data?.user;
    } catch (error: any) {
      // Return null if not authenticated (401 is expected)
      if (error.response?.status === 401) {
        return null;
      }
      throw error;
    }
  },

  // Get user's buildings
  getMyBuildings: async () => {
    const response = await api.get<ApiResponse<Building[]>>('/auth/my-buildings');
    return response.data.data || [];
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.put('/auth/me/password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
};

// Insurance API
export const insuranceApi = {
  // Get all insurances with optional filters
  getAll: async (buildingId?: string, paymentStatus?: PaymentStatus, insuranceStatus?: InsuranceStatus, unitId?: string): Promise<UnitInsuranceWithDetails[]> => {
    const params = new URLSearchParams();
    if (buildingId) params.append('building_id', buildingId);
    if (paymentStatus) params.append('payment_status', paymentStatus);
    if (insuranceStatus) params.append('insurance_status', insuranceStatus);
    if (unitId) params.append('unit_id', unitId);
    
    const queryString = params.toString();
    const url = `/insurances${queryString ? `?${queryString}` : ''}`;
    const response = await api.get<ApiResponse<UnitInsuranceWithDetails[]>>(url);
    return response.data.data || [];
  },

  // Get insurance for a specific unit (targeted query — also triggers auto-sync)
  getByUnitId: async (unitId: string): Promise<UnitInsuranceWithDetails | null> => {
    const response = await api.get<ApiResponse<UnitInsuranceWithDetails[]>>(`/insurances?unit_id=${unitId}`);
    const list = response.data.data || [];
    return list[0] ?? null;
  },

  // Get insurance by ID
  getById: async (id: string): Promise<UnitInsuranceWithDetails> => {
    const response = await api.get<ApiResponse<UnitInsuranceWithDetails>>(`/insurances/${id}`);
    if (!response.data.data) {
      throw new Error('Insurance not found');
    }
    return response.data.data;
  },

  // Get insurance summary
  getSummary: async (buildingId?: string): Promise<InsuranceSummary> => {
    const url = buildingId ? `/insurances/summary?building_id=${buildingId}` : '/insurances/summary';
    const response = await api.get<ApiResponse<InsuranceSummary>>(url);
    if (!response.data.data) {
      throw new Error('Failed to get insurance summary');
    }
    return response.data.data;
  },

  // Deposit insurance to owner
  depositToOwner: async (insuranceId: string, data: DepositToOwnerRequest): Promise<UnitInsuranceWithDetails> => {
    const response = await api.post<ApiResponse<UnitInsuranceWithDetails>>(`/insurances/${insuranceId}/deposit-to-owner`, data);
    if (!response.data.data) {
      throw new Error('Failed to deposit insurance to owner');
    }
    return response.data.data;
  },

  // Deposit all building insurances to owner
  depositBuildingInsurances: async (buildingId: string, data: DepositBuildingInsurancesRequest): Promise<{ count: number; total_amount: number }> => {
    const response = await api.post<ApiResponse<{ count: number; total_amount: number }>>(`/insurances/building/${buildingId}/deposit-to-owner`, data);
    if (!response.data.data) {
      throw new Error('Failed to deposit building insurances');
    }
    return response.data.data;
  },

  // Return insurance to tenant
  returnToTenant: async (insuranceId: string, data: ReturnToTenantRequest): Promise<UnitInsuranceWithDetails> => {
    const response = await api.post<ApiResponse<UnitInsuranceWithDetails>>(`/insurances/${insuranceId}/return-to-tenant`, data);
    if (!response.data.data) {
      throw new Error('Failed to return insurance to tenant');
    }
    return response.data.data;
  },

  // Get owner deposits
  getOwnerDeposits: async (ownerId: string): Promise<UnitInsuranceWithDetails[]> => {
    const response = await api.get<ApiResponse<UnitInsuranceWithDetails[]>>(`/insurances/owner/${ownerId}/deposits`);
    return response.data.data || [];
  },
};

// Advances API
export const advanceApi = {
  // Create new advance
  create: async (data: CreateAdvanceRequest): Promise<OwnerAdvance> => {
    const response = await api.post<ApiResponse<OwnerAdvance>>('/advances', data);
    if (!response.data.data) {
      throw new Error('Failed to create advance');
    }
    return response.data.data;
  },

  // Get all advances with filters
  getAll: async (filters?: {
    owner_id?: string;
    building_id?: string;
    status?: string;
    transaction_type?: string;
    from_date?: string;
    to_date?: string;
  }): Promise<OwnerAdvance[]> => {
    const params = new URLSearchParams();
    if (filters?.owner_id) params.append('owner_id', filters.owner_id);
    if (filters?.building_id) params.append('building_id', filters.building_id);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.transaction_type) params.append('transaction_type', filters.transaction_type);
    if (filters?.from_date) params.append('from_date', filters.from_date);
    if (filters?.to_date) params.append('to_date', filters.to_date);
    
    const queryString = params.toString();
    const url = `/advances${queryString ? `?${queryString}` : ''}`;
    const response = await api.get<ApiResponse<OwnerAdvance[]>>(url);
    return response.data.data || [];
  },

  // Get advances for a specific owner
  getOwnerAdvances: async (ownerId: string): Promise<OwnerAdvance[]> => {
    const response = await api.get<ApiResponse<OwnerAdvance[]>>(`/advances/owner/${ownerId}`);
    return response.data.data || [];
  },

  // Alias for getOwnerAdvances
  getByOwner: async (ownerId: string): Promise<OwnerAdvance[]> => {
    return advanceApi.getOwnerAdvances(ownerId);
  },

  // Get advance by ID
  getById: async (id: string): Promise<OwnerAdvance> => {
    const response = await api.get<ApiResponse<OwnerAdvance>>(`/advances/${id}`);
    if (!response.data.data) {
      throw new Error('Advance not found');
    }
    return response.data.data;
  },

  // Update advance
  update: async (id: string, data: UpdateAdvanceRequest): Promise<OwnerAdvance> => {
    const response = await api.patch<ApiResponse<OwnerAdvance>>(`/advances/${id}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update advance');
    }
    return response.data.data;
  },

  // Settle advance
  settle: async (id: string, data: SettleAdvanceRequest): Promise<OwnerAdvanceSettlement> => {
    const response = await api.post<ApiResponse<OwnerAdvanceSettlement>>(`/advances/${id}/settle`, data);
    if (!response.data.data) {
      throw new Error('Failed to settle advance');
    }
    return response.data.data;
  },

  // Get settlement history
  getSettlements: async (advanceId: string): Promise<OwnerAdvanceSettlement[]> => {
    const response = await api.get<ApiResponse<OwnerAdvanceSettlement[]>>(`/advances/${advanceId}/settlements`);
    return response.data.data || [];
  },

  // Delete advance
  delete: async (id: string): Promise<void> => {
    await api.delete(`/advances/${id}`);
  },

  // Get advances summary
  getSummary: async (ownerId?: string): Promise<AdvanceSummary> => {
    const url = ownerId ? `/advances/summary?owner_id=${ownerId}` : '/advances/summary';
    const response = await api.get<ApiResponse<AdvanceSummary>>(url);
    if (!response.data.data) {
      throw new Error('Failed to get advances summary');
    }
    return response.data.data;
  },

  // Approve a collector-submitted loan request
  approve: async (id: string, autoDeduct: boolean): Promise<OwnerAdvance> => {
    const response = await api.post<ApiResponse<OwnerAdvance>>(`/advances/${id}/approve`, { auto_deduct: autoDeduct });
    if (!response.data.data) {
      throw new Error('Failed to approve advance');
    }
    return response.data.data;
  },

  // Reject a collector-submitted loan request
  reject: async (id: string, reason?: string): Promise<OwnerAdvance> => {
    const response = await api.post<ApiResponse<OwnerAdvance>>(`/advances/${id}/reject`, { reason });
    if (!response.data.data) {
      throw new Error('Failed to reject advance');
    }
    return response.data.data;
  },

  // Get all advances submitted by a specific collector (admin view)
  getCollectorAdvances: async (collectorId: string): Promise<OwnerAdvance[]> => {
    const response = await api.get<ApiResponse<OwnerAdvance[]>>(`/advances/collector/${collectorId}`);
    return response.data.data || [];
  },
};

// Advance Receipts API
export const advanceReceiptApi = {
  // Get receipt by ID
  getById: async (id: string): Promise<any> => {
    const response = await api.get<ApiResponse<any>>(`/advance-receipts/${id}`);
    if (!response.data.data) {
      throw new Error('Failed to get receipt');
    }
    return response.data.data;
  },

  // Get all receipts for an advance
  getByAdvance: async (advanceId: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/advance-receipts/advance/${advanceId}`);
    return response.data.data || [];
  },

  // Get all receipts for an owner
  getByOwner: async (ownerId: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/advance-receipts/owner/${ownerId}`);
    return response.data.data || [];
  },

  // Get all receipts created by an admin
  getByAdmin: async (adminId: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/advance-receipts/admin/${adminId}`);
    return response.data.data || [];
  },
};

// Tenant API
export const tenantApi = {
  // Get tenant dashboard
  getDashboard: async (): Promise<TenantDashboard> => {
    const response = await api.get<ApiResponse<TenantDashboard>>('/tenant/dashboard');
    if (!response.data.data) {
      throw new Error('Failed to get dashboard');
    }
    return response.data.data;
  },

  // Get payment history
  getPaymentHistory: async (): Promise<TenantPaymentHistory[]> => {
    const response = await api.get<ApiResponse<TenantPaymentHistory[]>>('/tenant/payments');
    return response.data.data || [];
  },

  // Get payment receipt
  getPaymentReceipt: async (paymentId: string): Promise<any> => {
    const response = await api.get<ApiResponse<any>>(`/tenant/payments/${paymentId}/receipt`);
    if (!response.data.data) {
      throw new Error('Receipt not found');
    }
    return response.data.data;
  },

  // Get building rules
  getBuildingRules: async (): Promise<BuildingRule[]> => {
    const response = await api.get<ApiResponse<BuildingRule[]>>('/tenant/building-rules');
    return response.data.data || [];
  },

  // Create complaint
  createComplaint: async (formData: FormData): Promise<any> => {
    const response = await api.post<ApiResponse<any>>('/tenant/complaints', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (!response.data.data) {
      throw new Error('Failed to create complaint');
    }
    return response.data.data;
  },

  // Get complaints
  getComplaints: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/tenant/complaints');
    return response.data.data || [];
  },
};

// Admin API
export const adminApi = {
  // Get all complaints (optional status, buildingId filters)
  getComplaints: async (status?: string, buildingId?: string): Promise<any[]> => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (buildingId) params.append('buildingId', buildingId);
    const qs = params.toString();
    const response = await api.get<ApiResponse<any[]>>(`/admin/complaints${qs ? `?${qs}` : ''}`);
    return response.data.data || [];
  },

  // Get complaints for a specific renter/tenant
  getComplaintsByRenterId: async (renterId: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/admin/complaints?tenantId=${renterId}`);
    return response.data.data || [];
  },

  // Resolve complaint
  resolveComplaint: async (id: string, opts?: { response_ar: string }): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/complaints/${id}/resolve`, opts ?? {});
    return response.data.data;
  },

  // Update complaint status
  updateComplaintStatus: async (id: string, status: string): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/complaints/${id}/update-status`, { status });
    return response.data.data;
  },
};

// Notifications API (FCM panel notifications)
export const notificationsApi = {
  getNotifications: async (params?: { unread_only?: boolean; limit?: number; offset?: number }): Promise<{
    notifications: Array<{
      id: string;
      type: string;
      title: string;
      title_ar: string;
      body: string;
      body_ar: string;
      data: Record<string, unknown>;
      read_at: string | null;
      created_at: string;
    }>;
    unread_count: number;
  }> => {
    const searchParams = new URLSearchParams();
    if (params?.unread_only) searchParams.append('unread_only', 'true');
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.offset) searchParams.append('offset', params.offset.toString());
    const qs = searchParams.toString();
    const response = await api.get<ApiResponse<{ notifications: any[]; unread_count: number }>>(
      `/notifications${qs ? `?${qs}` : ''}`
    );
    if (!response.data.data) throw new Error('Failed to fetch notifications');
    return response.data.data;
  },
  markAsRead: async (id: string): Promise<void> => {
    await api.put(`/notifications/${id}/read`);
  },
};

// Utility Bill API
export const utilityBillApi = {
  // Upload new bill (collector)
  uploadBill: async (formData: FormData): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(
      '/collectors/me/bills',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    if (!response.data.data) {
      throw new Error('Failed to upload bill');
    }
    return response.data.data;
  },

  // Get collector's bills
  getCollectorBills: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/collectors/me/bills');
    return response.data.data || [];
  },

  // Get available recipients for collector
  getAvailableRecipients: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/collectors/me/bills/recipients');
    return response.data.data || [];
  },

  // Update bill (collector) - text fields only
  updateBill: async (billId: string, data: {
    note?: string;
    note_ar?: string;
    amount?: number;
    bill_type?: 'electric' | 'water' | 'combined';
  }): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/collectors/me/bills/${billId}`, data);
    if (!response.data.data) {
      throw new Error('Failed to update bill');
    }
    return response.data.data;
  },

  // Update bill with image (collector) - includes image replacement
  updateBillWithImage: async (billId: string, formData: FormData): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(
      `/collectors/me/bills/${billId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    if (!response.data.data) {
      throw new Error('Failed to update bill');
    }
    return response.data.data;
  },

  // Delete bill (collector)
  deleteBill: async (billId: string): Promise<void> => {
    await api.delete(`/collectors/me/bills/${billId}`);
  },

  // Get tenant's bills
  getTenantBills: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/tenants/me/bills');
    return response.data.data || [];
  },

  // Acknowledge bill (tenant)
  acknowledgeBill: async (billId: string, recipientId: string, response?: string, responseAr?: string): Promise<any> => {
    const apiResponse = await api.patch<ApiResponse<any>>(
      `/tenants/me/bills/${billId}/acknowledge`,
      {
        recipient_id: recipientId,
        response,
        response_ar: responseAr,
      }
    );
    if (!apiResponse.data.data) {
      throw new Error('Failed to acknowledge bill');
    }
    return apiResponse.data.data;
  },
};

export const collectorSalaryApi = {
  getCollectorsWithSalary: async (buildingId?: string): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/admin/collectors/with-salary', {
      params: buildingId ? { building_id: buildingId } : {},
    });
    return response.data.data || [];
  },

  setCollectorBuildingSalary: async (collectorId: string, buildingId: string, salary: number | null): Promise<void> => {
    await api.put(`/admin/collectors/${collectorId}/buildings/${buildingId}/salary`, { monthly_salary: salary ?? 0 });
  },

  getCollectorSalaryPayments: async (collectorId: string, params: { building_id?: string } = {}): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/admin/collectors/${collectorId}/salary-payments`, { params });
    return response.data.data || [];
  },

  paySalary: async (collectorId: string, buildingId: string, data: { year: number; month: number; notes?: string }): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(
      `/admin/collectors/${collectorId}/buildings/${buildingId}/salary-payment`,
      data
    );
    return response.data.data;
  },

  payBatch: async (buildingId: string, data: { year: number; month: number; notes?: string }): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(`/admin/buildings/${buildingId}/collector-salary-payment/batch`, data);
    return response.data.data;
  },

  payBatchAll: async (data: {
    year: number;
    month: number;
    notes?: string;
    exclude_collector_ids?: string[];
  }): Promise<{ paid: number; skipped: number; payments: any[] }> => {
    const response = await api.post<ApiResponse<any>>('/admin/collectors/salary-payment/batch-all', data);
    return response.data.data;
  },
};

export const employeeApi = {
  create: async (data: {
    name: string;
    name_ar?: string;
    national_id?: string;
    phone?: string;
    documents?: Array<{ name: string; data: string; mime_type: string }>;
    role: string;
    role_ar?: string;
  }): Promise<any> => {
    const response = await api.post<ApiResponse<any>>('/admin/employees', data);
    return response.data.data;
  },

  list: async (params: {
    building_id?: string;
    archived?: boolean;
    role?: string;
  } = {}): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/admin/employees', { params });
    return response.data.data || [];
  },

  getById: async (id: string): Promise<any> => {
    const response = await api.get<ApiResponse<any>>(`/admin/employees/${id}`);
    return response.data.data;
  },

  update: async (id: string, data: {
    name?: string;
    name_ar?: string;
    national_id?: string;
    phone?: string;
    documents?: Array<{ name: string; data: string; mime_type: string }>;
    role?: string;
    role_ar?: string;
  }): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/employees/${id}`, data);
    return response.data.data;
  },

  archive: async (id: string): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/employees/${id}/archive`);
    return response.data.data;
  },

  restore: async (id: string): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/employees/${id}/restore`);
    return response.data.data;
  },

  assignToBuilding: async (id: string, data: {
    building_id: string;
    monthly_salary: number;
    start_date?: string;
  }): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(`/admin/employees/${id}/assign`, data);
    return response.data.data;
  },

  updateAssignment: async (id: string, buildingId: string, data: {
    monthly_salary?: number;
    is_active?: boolean;
  }): Promise<any> => {
    const response = await api.put<ApiResponse<any>>(`/admin/employees/${id}/assign/${buildingId}`, data);
    return response.data.data;
  },

  removeAssignment: async (id: string, buildingId: string): Promise<void> => {
    await api.delete(`/admin/employees/${id}/assign/${buildingId}`);
  },

  getSalaryPayments: async (id: string, params: {
    building_id?: string;
    year?: number;
    month?: number;
  } = {}): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>(`/admin/employees/${id}/salary-payments`, { params });
    return response.data.data || [];
  },

  paySalary: async (id: string, data: {
    building_id: string;
    year: number;
    month: number;
    notes?: string;
  }): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(`/admin/employees/${id}/salary-payment`, data);
    return response.data.data;
  },

  payBatch: async (buildingId: string, data: {
    year: number;
    month: number;
    notes?: string;
  }): Promise<any> => {
    const response = await api.post<ApiResponse<any>>(`/admin/buildings/${buildingId}/salary-payment/batch`, data);
    return response.data.data;
  },

  payBatchAll: async (data: {
    year: number;
    month: number;
    notes?: string;
    exclude_employee_ids?: string[];
  }): Promise<{ paid: number; skipped: number; payments: any[] }> => {
    const response = await api.post<ApiResponse<any>>('/admin/employees/salary-payment/batch-all', data);
    return response.data.data;
  },
};

export default api;
