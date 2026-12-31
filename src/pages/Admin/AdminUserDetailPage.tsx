import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Edit3, Trash2, Upload, XCircle } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { AccountStatusBadge, BookingStatusBadge } from '../../components/dashboard/StatusBadge';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { generateSalt, hashDemoPassword } from '../../auth/passwordService';
import { formatCurrency } from '../../utils/format';
import {
  isSafeImageSrc,
  normalizeIdentifier,
  validatePasswordStrength,
  validateProfileImage,
  validateUsername,
} from '../../utils/validation';

export function AdminUserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const { users, bookings, updateUser, deleteUser } = useDataStore();
  const { showToast } = useAppContext();
  const navigate = useNavigate();

  const user = users.find((u) => u.id === userId);

  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [mobile, setMobile] = useState(user?.mobile ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>(user?.status ?? 'ACTIVE');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatarUrl);
  const [newPassword, setNewPassword] = useState('');

  if (!user) {
    return (
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#35251D]">User Not Found</h1>
        <Link to="/admin/users" className="text-sm font-semibold text-[#E87516]">
          Return to Users
        </Link>
      </div>
    );
  }

  const userBookings = bookings.filter((b) => b.userId === user.id);
  const fullName = `${user.firstName} ${user.lastName}`;
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  const openEdit = () => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setUsername(user.username);
    setEmail(user.email);
    setMobile(user.mobile ?? '');
    setAddress(user.address);
    setStatus(user.status);
    setAvatarUrl(user.avatarUrl);
    setNewPassword('');
    setFormError(null);
    setAvatarError(null);
    setEditing(true);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateProfileImage({ type: file.type, size: file.size });
    if (!validation.valid) {
      setAvatarError(validation.error ?? 'Invalid image.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanUser = normalizeIdentifier(username);
    const cleanEmail = normalizeIdentifier(email);
    const cleanAddr = address.trim();

    if (cleanFirst.length < 2 || cleanLast.length < 2) {
      setFormError('First name and last name must be at least 2 characters.');
      return;
    }
    const userCheck = validateUsername(cleanUser);
    if (!userCheck.valid) {
      setFormError(userCheck.error ?? 'Invalid username.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (cleanAddr.length < 5) {
      setFormError('Please enter a valid address.');
      return;
    }
    if (users.some((u) => u.id !== user.id && normalizeIdentifier(u.email) === cleanEmail)) {
      setFormError('Another user already uses this email address.');
      return;
    }
    if (users.some((u) => u.id !== user.id && normalizeIdentifier(u.username) === cleanUser)) {
      setFormError('Another user already uses this username.');
      return;
    }

    const patch: Parameters<typeof updateUser>[1] = {
      firstName: cleanFirst,
      lastName: cleanLast,
      username: cleanUser,
      email: cleanEmail,
      mobile: mobile.trim(),
      address: cleanAddr,
      status,
      avatarUrl,
    };

    if (newPassword.trim() !== '') {
      const pwdCheck = validatePasswordStrength(newPassword);
      if (!pwdCheck.valid) {
        setFormError(pwdCheck.error ?? 'New password does not meet strength requirements.');
        return;
      }
      const nextSalt = generateSalt();
      patch.salt = nextSalt;
      patch.passwordHash = hashDemoPassword(newPassword, nextSalt);
    }

    const result = await updateUser(user.id, patch);
    if (!result.ok) {
      setFormError(result.error ?? 'Could not update user.');
      return;
    }
    setNewPassword('');
    setEditing(false);
    showToast({
      type: 'success',
      title: 'User Updated',
      description: `${cleanFirst} ${cleanLast} has been updated successfully.`,
    });
  };

  const handleToggleStatus = async () => {
    const next = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const result = await updateUser(user.id, { status: next });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: result.error || `Could not ${next === 'ACTIVE' ? 'activate' : 'deactivate'} ${fullName}.`,
      });
      return;
    }
    showToast({
      type: 'info',
      title: `Account ${next === 'ACTIVE' ? 'Activated' : 'Deactivated'}`,
      description: `${fullName} is now ${next.toLowerCase()}.`,
    });
  };

  const handleConfirmDelete = () => {
    deleteUser(user.id);
    setDeleteOpen(false);
    showToast({
      type: 'success',
      title: 'User Deleted',
      description: `${fullName} (@${user.username}) has been removed. Historical booking records are preserved.`,
    });
    navigate('/admin/users', { replace: true });
  };

  return (
    <>
      <Seo
        title={`${fullName} | Admin | Ujjain Puja`}
        description="Inspect, edit, activate/deactivate, or delete devotee accounts and booking history."
        path={`/admin/users/${user.id}`}
      />

      <div className="space-y-6">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>

        {/* User Profile Summary Card */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {user.avatarUrl && isSafeImageSrc(user.avatarUrl) ? (
                <img
                  src={user.avatarUrl}
                  alt={fullName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#D4A64A] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#FBF2E4] text-[#701F27] border-2 border-[#D4A64A]/60 flex items-center justify-center text-lg font-bold shrink-0">
                  {initials}
                </div>
              )}
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#701F27] tabular-nums">
                  {user.id} · @{user.username}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
                  {fullName}
                </h1>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <AccountStatusBadge status={user.status} />
                  {user.isEmailVerified !== false ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Email Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium">
                      <XCircle className="w-3.5 h-3.5" /> Verification Pending
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit User
              </button>
              <button
                type="button"
                onClick={handleToggleStatus}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-semibold text-[#35251D] hover:bg-[#FBF2E4] cursor-pointer"
              >
                {user.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete User
              </button>
            </div>
          </div>

          <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#EFE6D8] text-sm">
            <div>
              <dt className="text-xs text-[#665045]">First Name</dt>
              <dd className="font-medium text-[#35251D]">{user.firstName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#665045]">Last Name</dt>
              <dd className="font-medium text-[#35251D]">{user.lastName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#665045]">Email Address</dt>
              <dd className="font-medium text-[#35251D] break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#665045]">Username</dt>
              <dd className="font-medium text-[#35251D]">@{user.username}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#665045]">Mobile Number</dt>
              <dd className="font-medium text-[#35251D] tabular-nums">
                {user.mobile || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#665045]">Registration Date</dt>
              <dd className="font-medium text-[#35251D] tabular-nums">
                {new Date(user.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#665045]">Address</dt>
              <dd className="font-medium text-[#35251D]">{user.address}</dd>
            </div>
          </dl>
        </div>

        {/* Edit User Form (inside Details page only) */}
        {editing && (
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border border-[#D4A64A]/60 rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                Edit User Account
              </h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs font-semibold text-[#665045] hover:text-[#35251D] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            {formError && (
              <div role="alert" className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800">
                {formError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
              {avatarUrl && isSafeImageSrc(avatarUrl) ? (
                <img
                  src={avatarUrl}
                  alt="Preview"
                  className="w-14 h-14 rounded-full object-cover border border-[#D4A64A] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-white border border-[#D4A64A] flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5 text-[#701F27]" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <label htmlFor="adm-edit-avatar" className="block text-xs font-medium text-[#35251D]">
                  Replace Profile Picture (JPG, PNG, WEBP · Max 2 MB)
                </label>
                <input
                  id="adm-edit-avatar"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="mt-1 block w-full text-xs text-[#665045]"
                />
                {avatarError && <p className="text-xs text-rose-700 mt-1">{avatarError}</p>}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="adm-u-first" className="block text-xs font-medium text-[#35251D] mb-1">
                  First Name *
                </label>
                <input
                  id="adm-u-first"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-u-last" className="block text-xs font-medium text-[#35251D] mb-1">
                  Last Name *
                </label>
                <input
                  id="adm-u-last"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-u-username" className="block text-xs font-medium text-[#35251D] mb-1">
                  Username *
                </label>
                <input
                  id="adm-u-username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-u-email" className="block text-xs font-medium text-[#35251D] mb-1">
                  Email Address *
                </label>
                <input
                  id="adm-u-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-u-mobile" className="block text-xs font-medium text-[#35251D] mb-1">
                  Mobile Number (optional)
                </label>
                <input
                  id="adm-u-mobile"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="adm-u-status" className="block text-xs font-medium text-[#35251D] mb-1">
                  Account Status
                </label>
                <select
                  id="adm-u-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="adm-u-addr" className="block text-xs font-medium text-[#35251D] mb-1">
                Address *
              </label>
              <textarea
                id="adm-u-addr"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-u-pwd" className="block text-xs font-medium text-[#35251D] mb-1">
                New Password (optional — leave blank to keep current password)
              </label>
              <input
                id="adm-u-pwd"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, uppercase, lowercase, number, symbol"
                className="w-full max-w-md px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
              <p className="text-[11px] text-[#665045] mt-1">
                Existing passwords are never visible. Entering a new password securely replaces it with a new salted hash.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] text-xs font-semibold text-[#35251D] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold cursor-pointer"
              >
                Save User Changes
              </button>
            </div>
          </form>
        )}

        {/* Booking History */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#35251D] mb-4">
            Booking History ({userBookings.length})
          </h2>
          {userBookings.length === 0 ? (
            <p className="text-sm text-[#665045]">This devotee has not submitted any bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                    <th className="py-2 pr-4 font-medium">Booking ID</th>
                    <th className="py-2 pr-4 font-medium">Puja</th>
                    <th className="py-2 pr-4 font-medium">Date</th>
                    <th className="py-2 pr-4 font-medium">Amount</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {userBookings.map((b) => (
                    <tr key={b.bookingId}>
                      <td className="py-3 pr-4">
                        <Link
                          to={`/admin/bookings/${encodeURIComponent(b.bookingId)}`}
                          className="font-semibold text-[#701F27] hover:underline tabular-nums"
                        >
                          {b.bookingId}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-[#35251D]">{b.pujaName}</td>
                      <td className="py-3 pr-4 text-[#665045] tabular-nums">
                        {b.confirmedDate ?? b.preferredDate}
                      </td>
                      <td className="py-3 pr-4 text-[#35251D] tabular-nums">
                        {formatCurrency(b.amount)}
                      </td>
                      <td className="py-3">
                        <BookingStatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={deleteOpen}
        title="Delete User Account"
        description={`Are you sure you want to permanently delete "${fullName}" (@${user.username}, ${user.email})? Historical bookings will remain intact for audit records.`}
        confirmLabel="Delete User"
        danger
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}

