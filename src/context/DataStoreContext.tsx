import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppNotification,
  BookingWorkflowStatus,
  ManagedBooking,
  PanditRecord,
  PlatformSettings,
  UserAccount,
} from '../auth/authTypes';
import type { Puja, PujaCategory } from '../types';
import type {
  ChatbotSettingsConfig,
  CustomerQueryRecord,
  CustomerQueryStatus,
} from '../types/chat';
import { useUserAuth } from '../auth/UserAuthContext';
import { useAdminAuth } from '../auth/AdminAuthContext';
import { isBackendApiEnabled, resolveUploadUrl } from '../services/apiClient';
import {
  bookingApi,
  categoryApi,
  notificationApi,
  panditApi,
  paymentApi,
  pujaApi,
  settingsApi,
  userApi,
} from '../services/poojanApi';
import { chatApi } from '../services/chatApi';
import {
  connectSocket,
  disconnectSocket,
  onNotificationNew,
  onUnreadCount,
  onNotificationRead,
  onAllNotificationsRead,
} from '../services/socketClient';

/**
 * API-backed data store (dummy-data removal, Phase: dynamic-only).
 *
 * Every list comes from the backend API; there are NO seed records, NO
 * localStorage persistence and NO static fallbacks. An empty database
 * yields empty arrays and pages render their empty states. Mutations call
 * the backend and refresh local state from the server response.
 *
 * Must be mounted INSIDE UserAuthProvider/AdminAuthProvider (it keys
 * role-scoped fetches off the authenticated session).
 */

export interface AdminBookingUpdatePayload {
  status?: BookingWorkflowStatus;
  assignedPanditId?: string;
  confirmedDate?: string;
  confirmedTime?: string;
  paymentStatus?: ManagedBooking['paymentStatus'];
  customerRemarks?: string;
  internalNotes?: string;
  actorName: string;
  timelineRemark?: string;
  onlineDetails?: Omit<AdminOnlineDetailsPayload, 'actorName'>;
  offlineDetails?: Omit<AdminOfflineDetailsPayload, 'actorName'>;
}

export interface AdminOnlineDetailsPayload {
  meetingLink?: string;
  streamingPlatform?: string;
  instructions?: string;
  onlineStatus: 'NOT_STARTED' | 'LINK_SHARED' | 'LIVE' | 'COMPLETED';
  actorName: string;
}

export interface AdminOfflineDetailsPayload {
  locationDetails: string;
  attendanceStatus: 'EXPECTED' | 'CHECKED_IN' | 'ABSENT' | 'COMPLETED';
  physicalInstructions?: string;
  devoteeCount?: number;
  actorName: string;
}

export interface AdminUserPatch {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  mobile?: string;
  address?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  newPassword?: string;
  avatarFile?: File;
}

export type PanditInput = Omit<PanditRecord, 'id' | 'createdAt'> & { avatarFile?: File };

const EMPTY_SETTINGS: PlatformSettings = {
  platformName: 'Ujjain Puja',
  supportPhone: '',
  supportEmail: '',
  taxRatePercent: 0,
  arrangementFeeInr: 0,
  maintenanceMode: false,
  allowNewRegistrations: true,
  announcementBanner: '',
};

const EMPTY_CHATBOT_SETTINGS: ChatbotSettingsConfig = {
  enabled: false,
  assistantName: 'Poojan Assistant',
  welcomeMessage: '',
  fallbackMessage: '',
  contactNumber: '',
  whatsappNumber: '',
  supportEmail: '',
  suggestedQuestions: [],
  businessInfo: '',
  publicFaqs: [],
  allowGeneralKnowledge: false,
  minRelevanceScore: 0.58,
  maxContextDocs: 6,
  maxHistoryMessages: 8,
  syncMeta: { lastFullSyncAt: null, lastSyncStatus: 'IDLE', lastSyncSummary: '' },
};

type AnyRecord = Record<string, unknown>;
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : v == null ? fallback : String(v));
const num = (v: unknown, fallback = 0): number => (Number.isFinite(Number(v)) ? Number(v) : fallback);

function mapPuja(raw: AnyRecord): Puja {
  return {
    id: str(raw.id || raw._id),
    slug: str(raw.slug),
    name: str(raw.name),
    sanskritName: str(raw.sanskritName),
    category: str(raw.category),
    categoryId: str(raw.categoryId) || undefined,
    shortDescription: str(raw.shortDescription),
    intro: str(raw.intro) || str(raw.shortDescription),
    image: resolveUploadUrl(str(raw.image)),
    imageAlt: str(raw.imageAlt),
    startingPrice: num(raw.startingPrice),
    duration: str(raw.duration),
    popularity: num(raw.popularity),
    featured: Boolean(raw.featured),
    location: str(raw.location),
    recommendedDays: str(raw.recommendedDays),
    muhuratNote: str(raw.muhuratNote),
    about: (raw.about as string[]) || [],
    significance: str(raw.significance),
    whyPerformed: (raw.whyPerformed as string[]) || [],
    whoShouldConsider: (raw.whoShouldConsider as string[]) || [],
    traditionalBenefits: (raw.traditionalBenefits as string[]) || [],
    vidhiSteps: (raw.vidhiSteps as Puja['vidhiSteps']) || [],
    samagri: (raw.samagri as string[]) || [],
    includedInBooking: (raw.includedInBooking as string[]) || [],
    packages: (raw.packages as Puja['packages']) || [],
    faqs: (raw.faqs as Puja['faqs']) || [],
    reviews: (raw.reviews as Puja['reviews']) || [],
    relatedSlugs: (raw.relatedSlugs as string[]) || [],
    modeConfig: raw.modeConfig as Puja['modeConfig'],
    seo: (raw.seo as Puja['seo']) || undefined,
    isActive: raw.isActive !== false,
  };
}

function mapCategory(raw: AnyRecord): PujaCategory {
  return {
    id: str(raw.id || raw._id) || undefined,
    slug: str(raw.slug),
    name: str(raw.name),
    sanskritName: str(raw.sanskritName),
    shortDescription: str(raw.shortDescription),
    overview: str(raw.overview),
    image: resolveUploadUrl(str(raw.image)),
    imageAlt: str(raw.imageAlt),
    iconKey: str(raw.iconKey),
    keyDeities: str(raw.keyDeities),
    isActive: raw.isActive !== false,
  };
}

function mapPandit(raw: AnyRecord): PanditRecord {
  return {
    id: str(raw.id || raw._id),
    name: str(raw.name),
    avatarUrl: resolveUploadUrl(str(raw.avatarUrl)),
    experienceYears: num(raw.experienceYears),
    specialization: (raw.specialization as string[]) || [],
    languages: (raw.languages as string[]) || [],
    mobile: str(raw.mobile),
    address: str(raw.address),
    availability: (['AVAILABLE', 'BUSY', 'ON_LEAVE'].includes(str(raw.availability))
      ? str(raw.availability)
      : 'AVAILABLE') as PanditRecord['availability'],
    status: str(raw.status) === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    bio: str(raw.bio),
    createdAt: str(raw.createdAt),
  };
}

function mapBooking(raw: AnyRecord): ManagedBooking {
  const assigned = raw.assignedPandit as AnyRecord | undefined;
  return {
    ...(raw as unknown as ManagedBooking),
    assignedPandit: assigned ? (mapPandit(assigned) as ManagedBooking['assignedPandit']) : undefined,
    internalNotes: str(raw.internalNotes),
    customerRemarks: str(raw.customerRemarks),
    timeline: (raw.timeline as ManagedBooking['timeline']) || [],
  };
}

function mapUser(raw: AnyRecord): UserAccount {
  return {
    id: str(raw.id || raw._id),
    username: str(raw.username),
    firstName: str(raw.firstName),
    lastName: str(raw.lastName),
    email: str(raw.email),
    mobile: str(raw.mobile),
    address: str(raw.address),
    avatarUrl: raw.avatarUrl ? resolveUploadUrl(str(raw.avatarUrl)) : undefined,
    role: 'USER',
    status: str(raw.status) === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    isEmailVerified: Boolean(raw.isEmailVerified),
    passwordHash: '',
    salt: '',
    createdAt: str(raw.createdAt),
    updatedAt: str(raw.updatedAt || raw.createdAt),
  };
}

function mapNotification(raw: AnyRecord): AppNotification {
  return {
    id: str(raw.id || raw._id),
    recipientRole: str(raw.recipientRole) === 'ADMIN' ? 'ADMIN' : 'USER',
    recipientId: str(raw.recipientId),
    title: str(raw.title),
    message: str(raw.message),
    bookingId: raw.bookingId ? str(raw.bookingId) : undefined,
    read: Boolean(raw.read),
    createdAt: str(raw.createdAt),
  };
}

function mapSettings(raw: AnyRecord): PlatformSettings {
  return {
    platformName: str(raw.platformName) || 'Ujjain Puja',
    supportPhone: str(raw.supportPhone),
    supportEmail: str(raw.supportEmail),
    taxRatePercent: num(raw.taxRatePercent),
    arrangementFeeInr: num(raw.arrangementFeeInr),
    maintenanceMode: Boolean(raw.maintenanceMode),
    allowNewRegistrations: raw.allowNewRegistrations !== false,
    announcementBanner: str(raw.announcementBanner),
  };
}

interface DataStoreContextValue {
  users: UserAccount[];
  bookings: ManagedBooking[];
  pandits: PanditRecord[];
  pujas: Puja[];
  categories: PujaCategory[];
  notifications: AppNotification[];
  unreadCount: number;
  settings: PlatformSettings;
  customerQueries: CustomerQueryRecord[];
  chatbotSettings: ChatbotSettingsConfig;
  dataLoading: boolean;

  updateUser: (userId: string, patch: AdminUserPatch) => Promise<{ ok: boolean; error?: string }>;
  deleteUser: (userId: string) => Promise<void>;
  upsertBookingFromServer: (booking: ManagedBooking) => void;
  createBooking: (booking: ManagedBooking) => { ok: boolean; booking?: ManagedBooking; error?: string };
  updateBookingByAdmin: (bookingId: string, payload: AdminBookingUpdatePayload) => Promise<{ ok: boolean; error?: string }>;
  markCashReceivedForBooking: (bookingId: string, actorName: string, note?: string) => Promise<{ ok: boolean; error?: string }>;
  updateBookingOnlineDetails: (bookingId: string, payload: AdminOnlineDetailsPayload) => Promise<{ ok: boolean; error?: string }>;
  updateBookingOfflineDetails: (bookingId: string, payload: AdminOfflineDetailsPayload) => Promise<{ ok: boolean; error?: string }>;
  verifyPaymentByOrderId: (orderId: string, role?: 'USER' | 'ADMIN') => Promise<{ ok: boolean; error?: string; data?: any }>;
  requestCancelBookingByUser: (bookingId: string, userId: string, reason: string) => Promise<boolean>;
  addPandit: (input: PanditInput) => Promise<{ ok: boolean; error?: string }>;
  updatePandit: (panditId: string, patch: Partial<PanditInput>) => Promise<{ ok: boolean; error?: string }>;
  deletePandit: (panditId: string) => Promise<void>;
  addPuja: (puja: Puja, imageFile?: File) => Promise<{ ok: boolean; error?: string }>;
  updatePuja: (pujaId: string, patch: Partial<Puja>, imageFile?: File) => Promise<{ ok: boolean; error?: string }>;
  deletePuja: (pujaId: string) => Promise<void>;
  addCategory: (category: PujaCategory) => Promise<{ ok: boolean; error?: string }>;
  updateCategory: (categoryId: string, patch: Partial<PujaCategory>) => Promise<{ ok: boolean; error?: string }>;
  deleteCategory: (categoryId: string, reassignToCategoryId?: string) => Promise<{ ok: boolean; error?: string; associatedCount?: number }>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (role: 'USER' | 'ADMIN', recipientId: string) => Promise<void>;
  updateSettings: (patch: Partial<PlatformSettings>) => Promise<{ ok: boolean; error?: string }>;
  addCustomerQuery: (payload: {
    fullName: string;
    email: string;
    mobile: string;
    query: string;
    additionalDetails?: string;
    sessionId?: string;
    source?: 'CHATBOT_FALLBACK' | 'CONTACT_FORM';
  }) => Promise<CustomerQueryRecord | null>;
  updateCustomerQuery: (
    id: string,
    patch: { status?: CustomerQueryStatus; internalRemarks?: string }
  ) => Promise<void>;
  deleteCustomerQuery: (id: string) => Promise<void>;
  updateChatbotSettings: (patch: Partial<ChatbotSettingsConfig>) => Promise<{ ok: boolean; error?: string }>;
  refreshAll: () => Promise<void>;
}

const DataStoreContext = createContext<DataStoreContextValue | null>(null);

function pujaToFormData(puja: Partial<Puja>, imageFile?: File): FormData {
  const form = new FormData();
  const scalars: (keyof Puja)[] = [
    'slug', 'name', 'sanskritName', 'category', 'categoryId', 'shortDescription', 'intro',
    'imageAlt', 'duration', 'location', 'recommendedDays', 'muhuratNote', 'significance',
  ];
  for (const key of scalars) {
    const value = puja[key];
    if (value !== undefined) form.append(key, String(value));
  }
  if (puja.startingPrice !== undefined) form.append('startingPrice', String(puja.startingPrice));
  if (puja.popularity !== undefined) form.append('popularity', String(puja.popularity));
  if (puja.featured !== undefined) form.append('featured', String(puja.featured));
  if (puja.isActive !== undefined) form.append('isActive', String(puja.isActive));
  const imageValue = puja.image;
  if (imageFile) {
    form.append('image', imageFile);
  } else if (imageValue !== undefined) {
    form.append('image', String(imageValue));
  }
  const jsonFields: (keyof Puja)[] = [
    'about', 'whyPerformed', 'whoShouldConsider', 'traditionalBenefits', 'vidhiSteps',
    'samagri', 'includedInBooking', 'packages', 'faqs', 'reviews', 'relatedSlugs', 'modeConfig', 'seo',
  ];
  for (const key of jsonFields) {
    const value = puja[key];
    if (value !== undefined) form.append(key, JSON.stringify(value));
  }
  return form;
}

export function DataStoreProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated: isUser, authLoading: userLoading } = useUserAuth();
  const { admin, isAuthenticated: isAdmin, authLoading: adminLoading } = useAdminAuth();
  const backendEnabled = isBackendApiEnabled();

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [bookings, setBookings] = useState<ManagedBooking[]>([]);
  const [pandits, setPandits] = useState<PanditRecord[]>([]);
  const [pujas, setPujas] = useState<Puja[]>([]);
  const [categories, setCategories] = useState<PujaCategory[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settings, setSettings] = useState<PlatformSettings>(EMPTY_SETTINGS);
  const [customerQueries, setCustomerQueries] = useState<CustomerQueryRecord[]>([]);
  const [chatbotSettings, setChatbotSettings] = useState<ChatbotSettingsConfig>(EMPTY_CHATBOT_SETTINGS);
  const [dataLoading, setDataLoading] = useState(backendEnabled);

  const refreshAll = useCallback(async () => {
    if (!backendEnabled) {
      setDataLoading(false);
      return;
    }
    const results = await Promise.allSettled([
      pujaApi
        .list({ includeInactive: isAdmin })
        .then((r) => setPujas((r.data || []).map((p) => mapPuja(p as unknown as AnyRecord)))),
      categoryApi
        .list({ includeInactive: isAdmin })
        .then((r) => setCategories((r.data || []).map((c) => mapCategory(c as unknown as AnyRecord)))),
      settingsApi.get().then((r) => setSettings(mapSettings(r.data as unknown as AnyRecord))),
    ]);
    void results;
    setDataLoading(false);
  }, [backendEnabled, isAdmin]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  // Role-scoped fetches once auth state settles.
  useEffect(() => {
    if (!backendEnabled || userLoading || adminLoading) return;
    let alive = true;
    (async () => {
      if (isAdmin) {
        const [b, u, p, n, q, cs] = await Promise.allSettled([
          bookingApi.listAllAdmin({}),
          userApi.listAdmin({ limit: 200 }),
          panditApi.list(),
          notificationApi.list('ADMIN'),
          chatApi.listQueriesAdmin({ limit: 200 }),
          chatApi.getSettingsAdmin(),
        ]);
        if (!alive) return;
        if (b.status === 'fulfilled') setBookings((b.value.data || []).map((x) => mapBooking(x as unknown as AnyRecord)));
        if (u.status === 'fulfilled') setUsers((u.value.data || []).map((x) => mapUser(x as unknown as AnyRecord)));
        if (p.status === 'fulfilled') setPandits((p.value.data || []).map((x) => mapPandit(x as unknown as AnyRecord)));
        if (n.status === 'fulfilled') setNotifications((n.value.data || []).map((n) => ({ ...n })));
        if (q.status === 'fulfilled') setCustomerQueries(q.value.data || []);
        if (cs.status === 'fulfilled') setChatbotSettings({ ...EMPTY_CHATBOT_SETTINGS, ...cs.value.data });
      } else if (isUser) {
        const [b, n] = await Promise.allSettled([bookingApi.myBookings(), notificationApi.list('USER')]);
        if (!alive) return;
        if (b.status === 'fulfilled') setBookings((b.value.data || []).map((x) => mapBooking(x as unknown as AnyRecord)));
        if (n.status === 'fulfilled') setNotifications((n.value.data || []).map((n) => ({ ...n })));
        // Assigned pandits are embedded on bookings (assignedPandit).
        const embedded = new Map<string, PanditRecord>();
        if (b.status === 'fulfilled') {
          for (const raw of b.value.data || []) {
            const ap = (raw as unknown as AnyRecord).assignedPandit as AnyRecord | undefined;
            if (ap) {
              const mapped = mapPandit(ap);
              embedded.set(mapped.id, mapped);
            }
          }
        }
        setPandits(Array.from(embedded.values()));
      } else {
        setBookings([]);
        setUsers([]);
        setPandits([]);
        setNotifications([]);
        setCustomerQueries([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [backendEnabled, isUser, isAdmin, userLoading, adminLoading, user?.id, admin?.id]);

  // Socket.IO real-time notification connection
  const socketRole = isAdmin ? 'ADMIN' : isUser ? 'USER' : null;
  const socketRecipientId = socketRole === 'ADMIN' ? (admin?.id ?? 'ALL_ADMINS') : user?.id ?? 'ALL_ADMINS';
  const isAuthenticated = Boolean(isAdmin || isUser);

  useEffect(() => {
    if (!backendEnabled || !isAuthenticated || !socketRole) return;

    // Token is sent via httpOnly cookie (withCredentials: true); server reads it from cookies.
    connectSocket('');

    const unsubNew = onNotificationNew((notification: any) => {
      setNotifications((prev) => {
        const exists = prev.find((n) => n.id === notification.id);
        if (exists) return prev;
        return [
          {
            id: notification.id,
            recipientRole: notification.recipientRole,
            recipientId: notification.recipientId,
            title: notification.title,
            message: notification.message,
            category: notification.category || 'GENERAL',
            type: notification.type || 'INFO',
            bookingId: notification.bookingId,
            read: Boolean(notification.read),
            createdAt: notification.createdAt,
          },
          ...prev,
        ];
      });
      setUnreadCount((prev) => prev + 1);
    });

    const unsubCount = onUnreadCount((data) => {
      setUnreadCount(data.count);
    });

    const unsubRead = onNotificationRead((data) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === data.id ? { ...n, read: true } : n))
      );
    });

    const unsubAllRead = onAllNotificationsRead(() => {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    });

    return () => {
      unsubNew();
      unsubCount();
      unsubRead();
      unsubAllRead();
    };
  }, [backendEnabled, isAuthenticated, socketRole]);


  // Public chatbot settings for anonymous/user visitors.
  useEffect(() => {
    if (!backendEnabled || isAdmin || userLoading || adminLoading) return;
    let alive = true;
    chatApi
      .getPublicSettings()
      .then((res) => {
        if (!alive) return;
        const d = res.data;
        setChatbotSettings((prev) => ({
          ...prev,
          enabled: Boolean(d.enabled),
          assistantName: d.assistantName || prev.assistantName,
          welcomeMessage: d.welcomeMessage || '',
          fallbackMessage: d.fallbackMessage || prev.fallbackMessage,
          contactNumber: d.contactNumber || '',
          whatsappNumber: d.whatsappNumber || '',
          supportEmail: d.supportEmail || '',
          suggestedQuestions: d.suggestedQuestions || [],
        }));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [backendEnabled, isAdmin, userLoading, adminLoading]);

  const upsertBookingFromServer = useCallback((booking: ManagedBooking) => {
    setBookings((prev) => {
      const idx = prev.findIndex((b) => b.bookingId === booking.bookingId || b.id === booking.id);
      if (idx === -1) return [booking, ...prev];
      const next = [...prev];
      next[idx] = { ...prev[idx], ...booking };
      return next;
    });
  }, []);

  const createBooking = useCallback((booking: ManagedBooking) => {
    return { ok: true as const, booking };
  }, []);

  const replacePuja = useCallback((raw: AnyRecord) => {
    const mapped = mapPuja(raw);
    setPujas((prev) => {
      const idx = prev.findIndex((p) => p.id === mapped.id || p.slug === mapped.slug);
      if (idx === -1) return [mapped, ...prev];
      const next = [...prev];
      next[idx] = mapped;
      return next;
    });
  }, []);

  const updateUser = useCallback(
    async (userId: string, patch: AdminUserPatch) => {
      try {
        const form = new FormData();
        for (const key of ['firstName', 'lastName', 'username', 'email', 'mobile', 'address', 'status'] as const) {
          if (patch[key] !== undefined) form.append(key, String(patch[key]));
        }
        if (patch.newPassword) form.append('newPassword', patch.newPassword);
        if (patch.avatarFile) form.append('avatar', patch.avatarFile);
        const res = await userApi.updateAdmin(userId, form);
        const mapped = mapUser(res.data as unknown as AnyRecord);
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...mapped } : u)));
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update user.' };
      }
    },
    []
  );

  const deleteUser = useCallback(async (userId: string) => {
    try {
      await userApi.deleteAdmin(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch {
      // State refresh below surfaces the persisted truth.
      void refreshAll();
    }
  }, [refreshAll]);

  const updateBookingByAdmin = useCallback(
    async (bookingId: string, payload: AdminBookingUpdatePayload) => {
      try {
        const { actorName: _actor, ...rest } = payload;
        const res = await bookingApi.updateAdmin(bookingId, rest as Record<string, unknown>);
        upsertBookingFromServer(mapBooking(res.data as unknown as AnyRecord));
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update booking.' };
      }
    },
    [upsertBookingFromServer]
  );

  const markCashReceivedForBooking = useCallback(
    async (bookingId: string, _actorName: string, note?: string) => {
      try {
        const payments = await paymentApi.getBookingPayments(bookingId, 'ADMIN');
        const cash = (payments.data || []).find(
          (p) => p.paymentMethod === 'CASH' && p.status !== 'PAID'
        ) || (payments.data || [])[0];
        if (!cash) return { ok: false as const, error: 'No payment record exists for this booking yet.' };
        await paymentApi.markCashReceivedAdmin(cash.id, note || '');
        const fresh = await bookingApi.listAllAdmin({});
        setBookings((fresh.data || []).map((x) => mapBooking(x as unknown as AnyRecord)));
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not mark cash received.' };
      }
    },
    []
  );

  const updateBookingOnlineDetails = useCallback(
    async (bookingId: string, payload: AdminOnlineDetailsPayload) => {
      const { actorName: _actor, ...onlineDetails } = payload;
      return updateBookingByAdmin(bookingId, {
        actorName: payload.actorName,
        onlineDetails,
      });
    },
    [updateBookingByAdmin]
  );

  const verifyPaymentByOrderId = useCallback(
    async (orderId: string, role: 'USER' | 'ADMIN' = 'ADMIN') => {
      try {
        const res = await paymentApi.verifyOrder(orderId, role);
        const data = res.data as unknown as AnyRecord;
        if (data && data.booking) {
          upsertBookingFromServer(mapBooking(data.booking));
        }
        return { ok: true as const, data };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Payment verification failed.' };
      }
    },
    [paymentApi, upsertBookingFromServer]
  );

  const updateBookingOfflineDetails = useCallback(
    async (bookingId: string, payload: AdminOfflineDetailsPayload) => {
      const { actorName: _actor, devoteeCount: _count, ...offlineDetails } = payload;
      return updateBookingByAdmin(bookingId, {
        actorName: payload.actorName,
        offlineDetails,
      });
    },
    [updateBookingByAdmin]
  );

  const requestCancelBookingByUser = useCallback(
    async (bookingId: string, _userId: string, reason: string) => {
      try {
        const res = await bookingApi.cancel(bookingId, reason);
        upsertBookingFromServer(mapBooking(res.data as unknown as AnyRecord));
        return true;
      } catch {
        return false;
      }
    },
    [upsertBookingFromServer]
  );

  const panditToFormData = useCallback((input: Partial<PanditInput>): FormData => {
    const form = new FormData();
    if (input.name !== undefined) form.append('name', input.name);
    if (input.experienceYears !== undefined) form.append('experienceYears', String(input.experienceYears));
    if (input.mobile !== undefined) form.append('mobile', input.mobile);
    if (input.address !== undefined) form.append('address', input.address);
    if (input.specialization !== undefined) form.append('specialization', input.specialization.join(', '));
    if (input.languages !== undefined) form.append('languages', input.languages.join(', '));
    if (input.availability !== undefined) form.append('availability', input.availability);
    if (input.status !== undefined) form.append('status', input.status);
    if (input.bio !== undefined) form.append('bio', input.bio);
    if (input.avatarFile) form.append('avatar', input.avatarFile);
    else if (input.avatarUrl && !input.avatarUrl.startsWith('data:')) {
      form.append('avatarUrl', input.avatarUrl);
    }
    return form;
  }, []);

  const addPandit = useCallback(
    async (input: PanditInput) => {
      try {
        const res = await panditApi.create(panditToFormData(input));
        setPandits((prev) => [mapPandit(res.data as unknown as AnyRecord), ...prev]);
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not add pandit.' };
      }
    },
    [panditToFormData]
  );

  const updatePandit = useCallback(
    async (panditId: string, patch: Partial<PanditInput>) => {
      try {
        const res = await panditApi.update(panditId, panditToFormData(patch));
        const mapped = mapPandit(res.data as unknown as AnyRecord);
        setPandits((prev) => prev.map((p) => (p.id === panditId ? mapped : p)));
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update pandit.' };
      }
    },
    [panditToFormData]
  );

  const deletePandit = useCallback(async (panditId: string) => {
    try {
      await panditApi.remove(panditId);
      setPandits((prev) => prev.filter((p) => p.id !== panditId));
    } catch {
      void refreshAll();
    }
  }, [refreshAll]);

  const addPuja = useCallback(async (puja: Puja, imageFile?: File) => {
    try {
      const res = await pujaApi.create(pujaToFormData(puja, imageFile));
      replacePuja(res.data as unknown as AnyRecord);
      return { ok: true as const };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Could not add puja.' };
    }
  }, [replacePuja]);

  const updatePuja = useCallback(
    async (pujaId: string, patch: Partial<Puja>, imageFile?: File) => {
      try {
        const res = await pujaApi.update(pujaId, pujaToFormData(patch, imageFile));
        replacePuja(res.data as unknown as AnyRecord);
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update puja.' };
      }
    },
    [replacePuja]
  );

  const deletePuja = useCallback(async (pujaId: string) => {
    try {
      await pujaApi.remove(pujaId);
      setPujas((prev) => prev.filter((p) => p.id !== pujaId));
    } catch {
      void refreshAll();
    }
  }, [refreshAll]);

  const categoryToFormData = useCallback((cat: Partial<PujaCategory>): FormData => {
    const form = new FormData();
    for (const key of ['name', 'slug', 'sanskritName', 'shortDescription', 'overview', 'keyDeities', 'iconKey', 'image', 'imageAlt'] as const) {
      const value = cat[key];
      if (value !== undefined) form.append(key, String(value));
    }
    return form;
  }, []);

  const addCategory = useCallback(
    async (category: PujaCategory) => {
      try {
        const res = await categoryApi.create(categoryToFormData(category));
        setCategories((prev) => [mapCategory(res.data as unknown as AnyRecord), ...prev]);
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not create category.' };
      }
    },
    [categoryToFormData]
  );

  const updateCategory = useCallback(
    async (categoryId: string, patch: Partial<PujaCategory>) => {
      try {
        const res = await categoryApi.update(categoryId, categoryToFormData(patch));
        const mapped = mapCategory(res.data as unknown as AnyRecord);
        setCategories((prev) => prev.map((c) => (c.id === categoryId || c.slug === mapped.slug ? mapped : c)));
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update category.' };
      }
    },
    [categoryToFormData]
  );

  const deleteCategory = useCallback(
    async (categoryId: string, reassignToCategoryId?: string) => {
      try {
        await categoryApi.remove(categoryId, reassignToCategoryId);
        setCategories((prev) => prev.filter((c) => c.id !== categoryId));
        void refreshAll();
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : 'Could not delete category.' };
      }
    },
    [refreshAll]
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      const role = isAdmin ? 'ADMIN' : 'USER';
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      try {
        await notificationApi.markRead(id, role);
      } catch {
        // Optimistic local state only; server remains source of truth on refetch.
      }
    },
    [isAdmin]
  );

  const markAllNotificationsRead = useCallback(
    async (role: 'USER' | 'ADMIN', _recipientId: string) => {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      try {
        await notificationApi.markAllRead(role);
      } catch {
        // See markNotificationRead.
      }
    },
    []
  );

  const updateSettings = useCallback(async (patch: Partial<PlatformSettings>) => {
    try {
      const res = await settingsApi.update(patch);
      setSettings(mapSettings(res.data as unknown as AnyRecord));
      return { ok: true as const };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update settings.' };
    }
  }, []);

  const addCustomerQuery = useCallback(async (payload: {
    fullName: string;
    email: string;
    mobile: string;
    query: string;
    additionalDetails?: string;
    sessionId?: string;
    source?: 'CHATBOT_FALLBACK' | 'CONTACT_FORM';
  }) => {
    try {
      const res = await chatApi.submitQuery(payload);
      return res.data;
    } catch {
      return null;
    }
  }, []);

  const updateCustomerQuery = useCallback(async (id: string, patch: { status?: CustomerQueryStatus; internalRemarks?: string }) => {
    try {
      const res = await chatApi.updateQueryAdmin(id, patch);
      setCustomerQueries((prev) => prev.map((q) => (q.id === id ? res.data : q)));
    } catch {
      // Keep prior state; admin list refreshes on next load.
    }
  }, []);

  const deleteCustomerQuery = useCallback(async (id: string) => {
    try {
      await chatApi.deleteQueryAdmin(id);
      setCustomerQueries((prev) => prev.filter((q) => q.id !== id));
    } catch {
      // Keep prior state on failure.
    }
  }, []);

  const updateChatbotSettings = useCallback(async (patch: Partial<ChatbotSettingsConfig>) => {
    try {
      const res = await chatApi.updateSettingsAdmin(patch);
      setChatbotSettings({ ...EMPTY_CHATBOT_SETTINGS, ...res.data });
      return { ok: true as const };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'Could not update chatbot settings.' };
    }
  }, []);

  const value = useMemo<DataStoreContextValue>(
    () => ({
      users,
      bookings,
      pandits,
      pujas,
      categories,
      notifications,
      unreadCount,
      settings,
      customerQueries,
      chatbotSettings,
      dataLoading,
      updateUser,
      deleteUser,
      upsertBookingFromServer,
      createBooking,
      updateBookingByAdmin,
      markCashReceivedForBooking,
      updateBookingOnlineDetails,
      updateBookingOfflineDetails,
      verifyPaymentByOrderId,
      requestCancelBookingByUser,
      addPandit,
      updatePandit,
      deletePandit,
      addPuja,
      updatePuja,
      deletePuja,
      addCategory,
      updateCategory,
      deleteCategory,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
      addCustomerQuery,
      updateCustomerQuery,
      deleteCustomerQuery,
      updateChatbotSettings,
      refreshAll,
    }),
    [
      users, bookings, pandits, pujas, categories, notifications, unreadCount, settings, customerQueries,
      chatbotSettings, dataLoading, updateUser, deleteUser, upsertBookingFromServer,
      createBooking, updateBookingByAdmin, markCashReceivedForBooking, updateBookingOnlineDetails,
      updateBookingOfflineDetails, verifyPaymentByOrderId, requestCancelBookingByUser, addPandit, updatePandit,
      deletePandit, addPuja, updatePuja, deletePuja, addCategory, updateCategory,
      deleteCategory, markNotificationRead, markAllNotificationsRead, updateSettings,
      addCustomerQuery, updateCustomerQuery, deleteCustomerQuery, updateChatbotSettings, refreshAll,
    ]
  );

  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>;
}

export function useDataStore(): DataStoreContextValue {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore must be used inside DataStoreProvider');
  return ctx;
}
