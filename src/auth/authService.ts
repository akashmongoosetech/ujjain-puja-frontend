import type {
  AdminAccount,
  SafeAdmin,
  SafeUser,
  UserAccount,
} from './authTypes';
import { generateSalt, hashDemoPassword, verifyDemoPassword } from './passwordService';
import { enforcePublicSignupRole } from './roleService';
import { normalizeIdentifier, normalizeMobile, validateUsername } from '../utils/validation';

export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
export const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
export const OTP_MAX_ATTEMPTS = 5;

export function toSafeUser(account: UserAccount): SafeUser {
  const {
    passwordHash: _ph,
    salt: _s,
    emailOtpHash: _oh,
    emailOtpSalt: _os,
    emailOtpExpiresAt: _oe,
    emailOtpAttempts: _oa,
    emailOtpLastSentAt: _ol,
    deletedAt: _da,
    ...safe
  } = account;
  return {
    ...safe,
    isEmailVerified: account.isEmailVerified !== false,
  };
}

export function toSafeAdmin(account: AdminAccount): SafeAdmin {
  const { passwordHash: _ph, salt: _s, ...safe } = account;
  return safe;
}

export function findUserByIdentifier(
  users: UserAccount[],
  identifier: string
): UserAccount | undefined {
  const norm = normalizeIdentifier(identifier);
  const normMob = normalizeMobile(identifier);
  if (!norm) return undefined;

  return users.find((u) => {
    if (u.deletedAt) return false;
    if (normalizeIdentifier(u.email) === norm) return true;
    if (normalizeIdentifier(u.username) === norm) return true;
    if (u.mobile && u.mobile.trim() !== '' && normMob.length === 10 && normalizeMobile(u.mobile) === normMob) {
      return true;
    }
    return false;
  });
}

export function findAdminByIdentifier(
  admins: AdminAccount[],
  identifier: string
): AdminAccount | undefined {
  const norm = normalizeIdentifier(identifier);
  const normMob = normalizeMobile(identifier);
  if (!norm) return undefined;

  return admins.find((a) => {
    if (normalizeIdentifier(a.email) === norm) return true;
    if (normalizeIdentifier(a.username) === norm) return true;
    if (a.mobile && normMob.length === 10 && normalizeMobile(a.mobile) === normMob) return true;
    return false;
  });
}

export type AuthResult<T> =
  | { ok: true; account: T }
  | { ok: false; error: string; code?: 'EMAIL_NOT_VERIFIED' | 'INACTIVE' | 'INVALID'; email?: string };

export function authenticateUser(
  users: UserAccount[],
  identifier: string,
  password: string
): AuthResult<UserAccount> {
  const user = findUserByIdentifier(users, identifier);
  if (!user) {
    return { ok: false, code: 'INVALID', error: 'Invalid login credentials. Please check your details.' };
  }
  if (user.status === 'INACTIVE' || user.deletedAt) {
    return {
      ok: false,
      code: 'INACTIVE',
      error: 'This user account is currently deactivated. Contact support for assistance.',
    };
  }
  if (!verifyDemoPassword(password, user.salt, user.passwordHash)) {
    return { ok: false, code: 'INVALID', error: 'Invalid login credentials. Please check your details.' };
  }
  if (user.isEmailVerified === false) {
    return {
      ok: false,
      code: 'EMAIL_NOT_VERIFIED',
      email: user.email,
      error: 'Please verify your email address with the OTP before logging in.',
    };
  }
  return { ok: true, account: user };
}

export function authenticateAdmin(
  admins: AdminAccount[],
  identifier: string,
  password: string
): AuthResult<AdminAccount> {
  const admin = findAdminByIdentifier(admins, identifier);
  if (!admin) {
    return { ok: false, code: 'INVALID', error: 'Invalid administrator credentials.' };
  }
  if (admin.status === 'INACTIVE') {
    return { ok: false, code: 'INACTIVE', error: 'This administrator account is disabled.' };
  }
  if (!verifyDemoPassword(password, admin.salt, admin.passwordHash)) {
    return { ok: false, code: 'INVALID', error: 'Invalid administrator credentials.' };
  }
  return { ok: true, account: admin };
}

export function generateNumericOtp(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function createEmailOtpRecord(otp = generateNumericOtp(), nowMs = Date.now()) {
  const emailOtpSalt = generateSalt();
  return {
    plainOtp: otp,
    record: {
      emailOtpSalt,
      emailOtpHash: hashDemoPassword(otp, emailOtpSalt),
      emailOtpExpiresAt: nowMs + OTP_EXPIRY_MS,
      emailOtpAttempts: 0,
      emailOtpLastSentAt: nowMs,
    },
  };
}

export function verifyEmailOtp(
  user: Pick<UserAccount, 'emailOtpHash' | 'emailOtpSalt' | 'emailOtpExpiresAt' | 'emailOtpAttempts'>,
  submittedOtp: string,
  nowMs = Date.now()
): { ok: true } | { ok: false; error: string; locked?: boolean } {
  const attempts = user.emailOtpAttempts ?? 0;
  if (attempts >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      locked: true,
      error: 'Maximum OTP attempts exceeded. Please request a new OTP.',
    };
  }
  if (!user.emailOtpHash || !user.emailOtpSalt || !user.emailOtpExpiresAt) {
    return { ok: false, error: 'No active OTP found. Please request a new verification code.' };
  }
  if (nowMs > user.emailOtpExpiresAt) {
    return { ok: false, error: 'This OTP has expired. Please click Resend OTP to get a new code.' };
  }
  const clean = submittedOtp.trim();
  if (!/^\d{6}$/.test(clean)) {
    return { ok: false, error: 'Please enter a valid 6-digit numeric OTP.' };
  }
  if (!verifyDemoPassword(clean, user.emailOtpSalt, user.emailOtpHash)) {
    return { ok: false, error: 'Incorrect OTP code. Please check and try again.' };
  }
  return { ok: true };
}

export interface RegisterUserPayload {
  firstName: string;
  lastName: string;
  username?: string;
  email: string;
  mobile?: string;
  address: string;
  password: string;
  avatarUrl?: string;
  requireEmailVerification?: boolean;
}

export function registerNewUserAccount(
  existingUsers: UserAccount[],
  payload: RegisterUserPayload,
  nowIso = new Date().toISOString()
): AuthResult<UserAccount> & { plainOtp?: string } {
  const cleanEmail = normalizeIdentifier(payload.email);
  const cleanMobile = normalizeMobile(payload.mobile ?? '');
  const activeExisting = existingUsers.filter((u) => !u.deletedAt);

  if (activeExisting.some((u) => normalizeIdentifier(u.email) === cleanEmail)) {
    return { ok: false, error: 'An account with this email address is already registered.' };
  }
  if (
    cleanMobile.length === 10 &&
    activeExisting.some((u) => u.mobile && normalizeMobile(u.mobile) === cleanMobile)
  ) {
    return { ok: false, error: 'An account with this mobile number is already registered.' };
  }

  let username = '';
  if (payload.username && payload.username.trim()) {
    const check = validateUsername(payload.username);
    if (!check.valid) return { ok: false, error: check.error ?? 'Invalid username.' };
    username = normalizeIdentifier(payload.username);
    if (activeExisting.some((u) => normalizeIdentifier(u.username) === username)) {
      return { ok: false, error: 'That username is already taken. Please choose another.' };
    }
  } else {
    const baseUsername = cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '_') || 'devotee';
    username = baseUsername;
    let counter = 1;
    while (activeExisting.some((u) => normalizeIdentifier(u.username) === username)) {
      username = `${baseUsername}_${counter++}`;
    }
  }

  const salt = generateSalt();
  const id = `USR-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString(36).slice(-3).toUpperCase()}`;
  const shouldVerify = payload.requireEmailVerification === true;
  const otpData = shouldVerify ? createEmailOtpRecord() : undefined;

  const account: UserAccount = {
    id,
    username,
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    email: cleanEmail,
    mobile: (payload.mobile ?? '').trim(),
    address: payload.address.trim(),
    avatarUrl: payload.avatarUrl,
    role: enforcePublicSignupRole(), // Strictly USER; never trusts client role input
    status: 'ACTIVE',
    isEmailVerified: !shouldVerify,
    ...(otpData ? otpData.record : {}),
    salt,
    passwordHash: hashDemoPassword(payload.password, salt),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return { ok: true, account, plainOtp: otpData?.plainOtp };
}

