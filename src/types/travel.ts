export type LocalTaxiServiceType =
  | 'UJJAIN_DARSHAN'
  | 'NALKHEDA_DARSHAN'
  | 'OMKARESHWAR_DARSHAN'
  | 'INDORE_VISITING';

export type TravelBookingStatus =
  | 'PENDING'
  | 'CONTACTED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED';

export type PreferredContactMethod = 'CALL' | 'WHATSAPP';

export type CabPreference = 'ANY' | 'HATCHBACK' | 'SEDAN' | 'SUV' | 'TEMPO_TRAVELLER';

export interface TravelStatusHistoryEntry {
  oldStatus: string;
  newStatus: TravelBookingStatus;
  changedBy?: string | null;
  changedByName?: string;
  updatedAt: string;
  note?: string;
}

export interface LocalTaxiBookingRecord {
  id: string;
  bookingReference: string;
  serviceType: LocalTaxiServiceType;
  fullName: string;
  mobileNumber: string;
  email: string;
  pickupLocation: string;
  destination: string;
  travelDate: string;
  pickupTime: string;
  passengerCount: number;
  numberOfDays: number;
  additionalRequirements: string;
  preferredContactMethod: PreferredContactMethod;
  bookingStatus: TravelBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLocalTaxiBookingRecord extends LocalTaxiBookingRecord {
  userId?: string;
  adminNotes: string;
  statusHistory: TravelStatusHistoryEntry[];
}

export interface CreateLocalTaxiPayload {
  serviceType: LocalTaxiServiceType;
  fullName: string;
  mobileNumber: string;
  email: string;
  pickupLocation: string;
  destination: string;
  travelDate: string;
  pickupTime: string;
  passengerCount: number;
  numberOfDays: number;
  additionalRequirements: string;
  preferredContactMethod: PreferredContactMethod;
}

export interface LongDistanceCabBookingRecord {
  id: string;
  bookingReference: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  pickupCity: string;
  dropCity: string;
  pickupAddress: string;
  dropAddress: string;
  journeyDate: string;
  pickupTime: string;
  returnJourneyRequired: boolean;
  returnDate: string;
  passengerCount: number;
  luggageDetails: string;
  cabPreference: CabPreference;
  additionalRequirements: string;
  preferredContactMethod: PreferredContactMethod;
  bookingStatus: TravelBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLongDistanceCabBookingRecord extends LongDistanceCabBookingRecord {
  userId?: string;
  adminNotes: string;
  statusHistory: TravelStatusHistoryEntry[];
}

export interface CreateLongDistanceCabPayload {
  fullName: string;
  mobileNumber: string;
  email: string;
  pickupCity: string;
  dropCity: string;
  pickupAddress: string;
  dropAddress: string;
  journeyDate: string;
  pickupTime: string;
  returnJourneyRequired: boolean;
  returnDate: string;
  passengerCount: number;
  luggageDetails: string;
  cabPreference: CabPreference;
  additionalRequirements: string;
  preferredContactMethod: PreferredContactMethod;
}

export interface TravelSummaryMetrics {
  total: number;
  pending: number;
  contacted: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

export interface TravelAdminListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  summary: TravelSummaryMetrics;
}
