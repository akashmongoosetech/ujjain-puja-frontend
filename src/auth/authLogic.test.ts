import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OTP_EXPIRY_MS,
  OTP_MAX_ATTEMPTS,
  authenticateAdmin,
  authenticateUser,
  createEmailOtpRecord,
  registerNewUserAccount,
  toSafeUser,
  verifyEmailOtp,
} from './authService';
import { hashDemoPassword, verifyDemoPassword } from './passwordService';
import { createDemoSession, isSessionValid } from './sessionService';
import {
  canCancelOwnBooking,
  canViewBooking,
  hasPermission,
  sanitizeBookingForUser,
} from './permissionService';
import {
  hasPanditScheduleConflict,
  isSafeImageSrc,
  isValidSlug,
  slugifyText,
  validatePasswordStrength,
  validateProfileImage,
  validateUsername,
} from '../utils/validation';
import { SEED_ADMINS, SEED_BOOKINGS, SEED_USERS } from '../data/seedStore';

test('password hashing stores non-plaintext salted digest and verifies correctly', () => {
  const salt = 'test_salt';
  const hash = hashDemoPassword('User@123', salt);
  assert.ok(!hash.includes('User@123'));
  assert.equal(verifyDemoPassword('User@123', salt, hash), true);
  assert.equal(verifyDemoPassword('WrongPass', salt, hash), false);
});

test('user login accepts email, username, and mobile number', () => {
  const byEmail = authenticateUser(SEED_USERS, 'user@ujjayini-pooja.sosapient.in', 'User@123');
  assert.equal(byEmail.ok, true);

  const byUsername = authenticateUser(SEED_USERS, 'demo_user', 'User@123');
  assert.equal(byUsername.ok, true);

  const byMobile = authenticateUser(SEED_USERS, '9876543210', 'User@123');
  assert.equal(byMobile.ok, true);

  const wrongPwd = authenticateUser(SEED_USERS, 'user@ujjayini-pooja.sosapient.in', 'Wrong@123');
  assert.equal(wrongPwd.ok, false);

  // Admin credentials must never authenticate through USER portal
  const adminOnUser = authenticateUser(SEED_USERS, 'admin@ujjayini-pooja.sosapient.in', 'Admin@123');
  assert.equal(adminOnUser.ok, false);
});

test('admin login accepts email, username, and mobile and rejects user accounts', () => {
  assert.equal(authenticateAdmin(SEED_ADMINS, 'admin@ujjayini-pooja.sosapient.in', 'Admin@123').ok, true);
  assert.equal(authenticateAdmin(SEED_ADMINS, 'admin', 'Admin@123').ok, true);
  assert.equal(authenticateAdmin(SEED_ADMINS, '9876543211', 'Admin@123').ok, true);
  assert.equal(authenticateAdmin(SEED_ADMINS, 'user@ujjayini-pooja.sosapient.in', 'User@123').ok, false);
});

test('registerNewUserAccount rejects duplicates and always assigns USER role', () => {
  const dupEmail = registerNewUserAccount(SEED_USERS, {
    firstName: 'Test',
    lastName: 'User',
    email: 'user@ujjayini-pooja.sosapient.in',
    mobile: '9999988888',
    address: 'Ujjain',
    password: 'Password@123',
  });
  assert.equal(dupEmail.ok, false);

  const dupMobile = registerNewUserAccount(SEED_USERS, {
    firstName: 'Test',
    lastName: 'User',
    email: 'fresh@example.com',
    mobile: '9876543210',
    address: 'Ujjain',
    password: 'Password@123',
  });
  assert.equal(dupMobile.ok, false);

  const created = registerNewUserAccount(SEED_USERS, {
    firstName: 'Kiran',
    lastName: 'Mehta',
    email: 'kiran.mehta@example.com',
    mobile: '9999911111',
    address: 'Dewas Road, Ujjain',
    password: 'Password@123',
  });
  assert.equal(created.ok, true);
  if (created.ok) {
    assert.equal(created.account.role, 'USER');
    const safe = toSafeUser(created.account);
    assert.equal('passwordHash' in safe, false);
    assert.equal('salt' in safe, false);
  }
});

test('session validation checks expected role and expiration', () => {
  const now = 1_000_000;
  const userSession = createDemoSession('USR-1001', 'USER', false, now);
  assert.equal(isSessionValid(userSession, 'USER', now + 1000), true);
  assert.equal(isSessionValid(userSession, 'ADMIN', now + 1000), false);
  assert.equal(isSessionValid(userSession, 'USER', userSession.expiresAt + 1), false);
});

test('RBAC permissions, booking ownership, and internal note redaction work strictly', () => {
  assert.equal(hasPermission('USER', 'booking:create'), true);
  assert.equal(hasPermission('USER', 'admin:dashboard'), false);
  assert.equal(hasPermission('ADMIN', 'admin:bookings_manage'), true);

  const ownBooking = SEED_BOOKINGS[0]; // owned by USR-1001
  assert.equal(canViewBooking('USER', 'USR-1001', ownBooking), true);
  assert.equal(canViewBooking('USER', 'USR-1002', ownBooking), false);
  assert.equal(canViewBooking('ADMIN', 'ADM-001', ownBooking), true);

  assert.equal(canCancelOwnBooking('USER', 'USR-1001', ownBooking), true);
  assert.equal(canCancelOwnBooking('USER', 'USR-1002', ownBooking), false);

  const sanitized = sanitizeBookingForUser({ ...ownBooking, internalNotes: 'SECRET ADMIN NOTE' });
  assert.equal('internalNotes' in sanitized, false);
});

test('image validation and safe URL check reject invalid files and unsafe schemes', () => {
  assert.equal(validateProfileImage({ type: 'image/png', size: 100_000 }).valid, true);
  assert.equal(validateProfileImage({ type: 'image/svg+xml', size: 1000 }).valid, false);
  assert.equal(validateProfileImage({ type: 'image/jpeg', size: 5 * 1024 * 1024 }).valid, false);
  assert.equal(isSafeImageSrc('javascript:alert(1)'), false);
  assert.equal(isSafeImageSrc('data:image/png;base64,AAAA'), true);
  assert.equal(isSafeImageSrc('/src/assets/images/test.jpg'), true);
});

test('hasPanditScheduleConflict detects overlapping active assignment', () => {
  const b1 = SEED_BOOKINGS[0];
  const conflict = hasPanditScheduleConflict(
    SEED_BOOKINGS,
    b1.assignedPanditId!,
    b1.confirmedDate!,
    b1.confirmedTime!,
    'DIFFERENT-ID'
  );
  assert.ok(conflict);
  const selfExcluded = hasPanditScheduleConflict(
    SEED_BOOKINGS,
    b1.assignedPanditId!,
    b1.confirmedDate!,
    b1.confirmedTime!,
    b1.bookingId
  );
  assert.equal(selfExcluded, undefined);
});

test('email OTP hashing, expiry, attempt limit, and unverified login block work strictly', () => {
  const created = registerNewUserAccount(SEED_USERS, {
    firstName: 'Ananya',
    lastName: 'Verma',
    username: 'ananya_verma',
    email: 'ananya.verma@example.com',
    address: 'Freeganj, Ujjain',
    password: 'Password@123',
    requireEmailVerification: true,
  });
  assert.equal(created.ok, true);
  if (!created.ok || !created.plainOtp) return;

  assert.equal(created.account.isEmailVerified, false);
  assert.equal(created.account.mobile, '');
  assert.ok(!created.account.emailOtpHash?.includes(created.plainOtp));

  const safe = toSafeUser(created.account);
  assert.equal('emailOtpHash' in safe, false);
  assert.equal('emailOtpSalt' in safe, false);
  assert.equal(safe.isEmailVerified, false);

  // Login blocked while unverified
  const blocked = authenticateUser([...SEED_USERS, created.account], 'ananya_verma', 'Password@123');
  assert.equal(blocked.ok, false);
  if (!blocked.ok) {
    assert.equal(blocked.code, 'EMAIL_NOT_VERIFIED');
  }

  // Duplicate username rejected
  const dupUsername = registerNewUserAccount([...SEED_USERS, created.account], {
    firstName: 'Other',
    lastName: 'Person',
    username: 'ananya_verma',
    email: 'other@example.com',
    address: 'Ujjain',
    password: 'Password@123',
  });
  assert.equal(dupUsername.ok, false);

  // Valid OTP passes before expiry
  const okOtp = verifyEmailOtp(created.account, created.plainOtp, Date.now() + 1000);
  assert.equal(okOtp.ok, true);

  // Expired OTP fails
  const expired = verifyEmailOtp(
    created.account,
    created.plainOtp,
    Date.now() + OTP_EXPIRY_MS + 1000
  );
  assert.equal(expired.ok, false);

  // Wrong OTP fails & max attempts locks verification
  const fresh = createEmailOtpRecord('654321', 1000);
  assert.equal(verifyEmailOtp(fresh.record, '111111', 2000).ok, false);
  const locked = verifyEmailOtp(
    { ...fresh.record, emailOtpAttempts: OTP_MAX_ATTEMPTS },
    '654321',
    2000
  );
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.locked, true);
});

test('slug, username, and password strength helpers enforce strict rules', () => {
  assert.equal(slugifyText('Vastu & Home Shanti Puja!'), 'vastu-home-shanti-puja');
  assert.equal(isValidSlug('vastu-shanti-puja'), true);
  assert.equal(isValidSlug('Vastu_Shanti!'), false);

  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('valid_user_1').valid, true);
  assert.equal(validateUsername('bad user!').valid, false);

  assert.equal(validatePasswordStrength('weak').valid, false);
  assert.equal(validatePasswordStrength('NoSymbol123').valid, false);
  assert.equal(validatePasswordStrength('Strong@123').valid, true);
});

