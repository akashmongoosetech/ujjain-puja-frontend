import { apiRequest, isBackendApiEnabled } from './apiClient';
import type { ApiEnvelope } from './poojanApi';
import type {
  AdminLocalTaxiBookingRecord,
  AdminLongDistanceCabBookingRecord,
  CreateLocalTaxiPayload,
  CreateLongDistanceCabPayload,
  LocalTaxiBookingRecord,
  LongDistanceCabBookingRecord,
  TravelAdminListMeta,
  TravelBookingStatus,
} from '../types/travel';

export const localTaxiApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  createBooking(payload: CreateLocalTaxiPayload) {
    return apiRequest<ApiEnvelope<LocalTaxiBookingRecord> & { deduplicated?: boolean }>(
      '/taxi-bookings',
      {
        method: 'POST',
        role: 'USER',
        body: JSON.stringify(payload),
      }
    );
  },

  listMyBookings() {
    return apiRequest<ApiEnvelope<LocalTaxiBookingRecord[]>>('/taxi-bookings/my-bookings', {
      role: 'USER',
    });
  },

  getMyBookingById(id: string) {
    return apiRequest<ApiEnvelope<LocalTaxiBookingRecord>>(
      `/taxi-bookings/${encodeURIComponent(id)}`,
      { role: 'USER' }
    );
  },

  listAdminBookings(
    params: {
      search?: string;
      serviceType?: string;
      bookingStatus?: string;
      travelDate?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.serviceType && params.serviceType !== 'ALL') qs.set('serviceType', params.serviceType);
    if (params.bookingStatus && params.bookingStatus !== 'ALL') {
      qs.set('bookingStatus', params.bookingStatus);
    }
    if (params.travelDate) qs.set('travelDate', params.travelDate);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<ApiEnvelope<AdminLocalTaxiBookingRecord[]> & { meta?: TravelAdminListMeta }>(
      `/admin/taxi-bookings${suffix}`,
      { role: 'ADMIN' }
    );
  },

  getAdminBookingById(id: string) {
    return apiRequest<ApiEnvelope<AdminLocalTaxiBookingRecord>>(
      `/admin/taxi-bookings/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  updateStatus(id: string, status: TravelBookingStatus, note = '') {
    return apiRequest<ApiEnvelope<AdminLocalTaxiBookingRecord>>(
      `/admin/taxi-bookings/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ status, note }),
      }
    );
  },

  updateNotes(id: string, adminNotes: string) {
    return apiRequest<ApiEnvelope<AdminLocalTaxiBookingRecord>>(
      `/admin/taxi-bookings/${encodeURIComponent(id)}/notes`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ adminNotes }),
      }
    );
  },

  deleteBooking(id: string) {
    return apiRequest<ApiEnvelope<{ id: string; bookingReference: string }>>(
      `/admin/taxi-bookings/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },
};

export const longDistanceCabApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  createBooking(payload: CreateLongDistanceCabPayload) {
    return apiRequest<ApiEnvelope<LongDistanceCabBookingRecord> & { deduplicated?: boolean }>(
      '/cab-bookings',
      {
        method: 'POST',
        role: 'USER',
        body: JSON.stringify(payload),
      }
    );
  },

  listMyBookings() {
    return apiRequest<ApiEnvelope<LongDistanceCabBookingRecord[]>>('/cab-bookings/my-bookings', {
      role: 'USER',
    });
  },

  getMyBookingById(id: string) {
    return apiRequest<ApiEnvelope<LongDistanceCabBookingRecord>>(
      `/cab-bookings/${encodeURIComponent(id)}`,
      { role: 'USER' }
    );
  },

  listAdminBookings(
    params: {
      search?: string;
      pickupCity?: string;
      dropCity?: string;
      bookingStatus?: string;
      journeyDate?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.pickupCity && params.pickupCity !== 'ALL') qs.set('pickupCity', params.pickupCity);
    if (params.dropCity && params.dropCity !== 'ALL') qs.set('dropCity', params.dropCity);
    if (params.bookingStatus && params.bookingStatus !== 'ALL') {
      qs.set('bookingStatus', params.bookingStatus);
    }
    if (params.journeyDate) qs.set('journeyDate', params.journeyDate);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<
      ApiEnvelope<AdminLongDistanceCabBookingRecord[]> & { meta?: TravelAdminListMeta }
    >(`/admin/cab-bookings${suffix}`, { role: 'ADMIN' });
  },

  getAdminBookingById(id: string) {
    return apiRequest<ApiEnvelope<AdminLongDistanceCabBookingRecord>>(
      `/admin/cab-bookings/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  updateStatus(id: string, status: TravelBookingStatus, note = '') {
    return apiRequest<ApiEnvelope<AdminLongDistanceCabBookingRecord>>(
      `/admin/cab-bookings/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ status, note }),
      }
    );
  },

  updateNotes(id: string, adminNotes: string) {
    return apiRequest<ApiEnvelope<AdminLongDistanceCabBookingRecord>>(
      `/admin/cab-bookings/${encodeURIComponent(id)}/notes`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ adminNotes }),
      }
    );
  },

  deleteBooking(id: string) {
    return apiRequest<ApiEnvelope<{ id: string; bookingReference: string }>>(
      `/admin/cab-bookings/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },
};
