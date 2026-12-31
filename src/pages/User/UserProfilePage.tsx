import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Upload } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';
import { isSafeImageSrc, validateProfileImage } from '../../utils/validation';
import { resolveUploadUrl } from '../../services/apiClient';

export function UserProfilePage() {
  const { user, updateProfile } = useUserAuth();
  const { showToast } = useAppContext();

  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [mobile, setMobile] = useState(user?.mobile ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateProfileImage(file);
    if (!check.valid) {
      setError(check.error ?? 'Invalid image file.');
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeImageSrc(reader.result)) {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !mobile.trim() || !address.trim()) {
      setError('Please fill in all required profile fields.');
      return;
    }
    const result = await updateProfile({ firstName, lastName, email, mobile, address, avatarFile: avatarFile ?? undefined });
    if (!result.ok) {
      setError(result.error ?? 'Could not update profile.');
      return;
    }
    showToast({
      type: 'success',
      title: 'Profile Updated',
      description: 'Your devotee profile details have been saved.',
    });
  };

  const initials = `${firstName.charAt(0) || 'D'}${lastName.charAt(0) || 'V'}`.toUpperCase();

  return (
    <>
      <Seo
        title="My Profile | Ujjain Puja"
        description="Update your devotee contact information, address, and profile photo."
        path="/user/profile"
      />

      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            My Profile
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Keep your contact and address details accurate for seamless puja coordination.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-5"
        >
          {/* Avatar */}
          <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E8D9C3]">
            {avatarUrl && isSafeImageSrc(avatarUrl) ? (
              <img
                src={resolveUploadUrl(avatarUrl)}
                alt={`${firstName} ${lastName}`}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#D4A64A]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#FBF2E4] text-[#701F27] border-2 border-[#D4A64A] flex items-center justify-center font-display text-2xl font-bold">
                {initials}
              </div>
            )}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-xs font-semibold text-[#35251D] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload New Photo
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="sr-only"
                />
              </label>
              <p className="text-[11px] text-[#665045]">JPG, JPEG, PNG, or WEBP · Max 2 MB</p>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-first" className="block text-xs font-medium text-[#35251D] mb-1">
                First Name
              </label>
              <input
                id="prof-first"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
              />
            </div>
            <div>
              <label htmlFor="prof-last" className="block text-xs font-medium text-[#35251D] mb-1">
                Last Name
              </label>
              <input
                id="prof-last"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-[#35251D] mb-1">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
              />
            </div>
            <div>
              <label htmlFor="prof-mobile" className="block text-xs font-medium text-[#35251D] mb-1">
                Mobile Number
              </label>
              <input
                id="prof-mobile"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-address" className="block text-xs font-medium text-[#35251D] mb-1">
              Full Address
            </label>
            <textarea
              id="prof-address"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#665045]">
              Account Type: <strong className="text-[#35251D]">Devotee (USER)</strong>
            </span>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
