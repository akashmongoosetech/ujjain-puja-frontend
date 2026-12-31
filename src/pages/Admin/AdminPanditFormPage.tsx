import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, User } from 'lucide-react';
import type { PanditRecord } from '../../auth/authTypes';
import { Seo } from '../../components/common/Seo';
import { useDataStore, type PanditInput } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { isSafeImageSrc, normalizeMobile, validateProfileImage } from '../../utils/validation';

export function AdminPanditFormPage() {
  const { panditId } = useParams<{ panditId?: string }>();
  const { pandits, addPandit, updatePandit } = useDataStore();
  const { showToast } = useAppContext();
  const navigate = useNavigate();

  const existing = panditId ? pandits.find((p) => p.id === panditId) : undefined;
  const isEdit = Boolean(panditId);

  const [name, setName] = useState(existing?.name ?? '');
  const [experienceYears, setExperienceYears] = useState(existing?.experienceYears ?? 12);
  const [mobile, setMobile] = useState(existing?.mobile ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [specialization, setSpecialization] = useState(existing?.specialization.join(', ') ?? '');
  const [languages, setLanguages] = useState(existing?.languages.join(', ') ?? '');
  const [availability, setAvailability] = useState<PanditRecord['availability']>(
    existing?.availability ?? 'AVAILABLE'
  );
  const [status, setStatus] = useState<PanditRecord['status']>(existing?.status ?? 'ACTIVE');
  const [bio, setBio] = useState(existing?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(existing?.avatarUrl ?? '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarName, setAvatarName] = useState('');
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setExperienceYears(existing.experienceYears);
      setMobile(existing.mobile);
      setAddress(existing.address);
      setSpecialization(existing.specialization.join(', '));
      setLanguages(existing.languages.join(', '));
      setAvailability(existing.availability);
      setStatus(existing.status);
      setBio(existing.bio);
      setAvatarUrl(existing.avatarUrl);
    }
  }, [existing]);

  if (isEdit && !existing) {
    return (
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Pandit Not Found</h1>
        <Link to="/admin/pandits" className="text-sm font-semibold text-[#E87516]">
          Return to Pandits
        </Link>
      </div>
    );
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setImageError('');
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateProfileImage(file);
    if (!validation.valid) {
      setImageError(validation.error ?? 'Invalid profile image.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!isSafeImageSrc(result)) {
        setImageError('Could not read the selected image.');
        return;
      }
      setAvatarUrl(result);
      setAvatarName(file.name);
      setAvatarFile(file);
    };
    reader.onerror = () => setImageError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanMobile = mobile.trim();
    const cleanAddress = address.trim();
    const cleanBio = bio.trim();
    const specList = specialization.split(',').map((s) => s.trim()).filter(Boolean);
    const langList = languages.split(',').map((s) => s.trim()).filter(Boolean);
    const expNum = Number(experienceYears);

    if (!cleanName) {
      setError('Full name is required.');
      return;
    }
    if (!Number.isFinite(expNum) || expNum < 1 || expNum > 80) {
      setError('Years of experience must be between 1 and 80.');
      return;
    }
    if (normalizeMobile(cleanMobile).length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (specList.length === 0) {
      setError('Please add at least one specialization (comma separated).');
      return;
    }
    if (langList.length === 0) {
      setError('Please add at least one language (comma separated).');
      return;
    }
    if (!cleanAddress) {
      setError('Address is required.');
      return;
    }
    if (!cleanBio) {
      setError('Short bio is required.');
      return;
    }
    if (!avatarUrl || !isSafeImageSrc(avatarUrl)) {
      setError('Profile picture is required. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (isEdit && existing) {
      const result = await updatePandit(existing.id, {
        name: cleanName,
        avatarUrl,
        avatarFile: avatarFile ?? undefined,
        experienceYears: expNum,
        mobile: cleanMobile,
        address: cleanAddress,
        specialization: specList,
        languages: langList,
        availability,
        status,
        bio: cleanBio,
      });
      if (!result.ok) {
        setError(result.error || 'Could not update pandit.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Pandit Updated',
        description: `${cleanName}'s profile has been updated.`,
      });
      navigate(`/admin/pandits/${encodeURIComponent(existing.id)}`);
    } else {
      const record: PanditInput = {
        name: cleanName,
        avatarUrl,
        avatarFile: avatarFile ?? undefined,
        experienceYears: expNum,
        mobile: cleanMobile,
        address: cleanAddress,
        specialization: specList,
        languages: langList,
        availability,
        status,
        bio: cleanBio,
      };
      const result = await addPandit(record);
      if (!result.ok) {
        setError(result.error || 'Could not add pandit.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Pandit Added',
        description: `${record.name} has been added to the roster.`,
      });
      navigate('/admin/pandits');
    }
  };

  return (
    <>
      <Seo
        title={`${isEdit ? 'Edit Pandit' : 'Add Pandit'} | Admin | Ujjain Puja`}
        description="Add or edit a Vedic pandit profile in the Ujjain Puja management system."
        path={isEdit && existing ? `/admin/pandits/${existing.id}/edit` : '/admin/pandits/add'}
      />

      <div className="max-w-2xl space-y-5">
        <Link
          to={isEdit && existing ? `/admin/pandits/${encodeURIComponent(existing.id)}` : '/admin/pandits'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
        >
          <ArrowLeft className="w-4 h-4" /> {isEdit ? 'Back to Pandit Details' : 'Back to Pandits'}
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
          {isEdit ? `Edit ${existing?.name}` : 'Add New Pandit'}
        </h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          {/* Required Profile Picture Upload */}
          <div>
            <label htmlFor="pnd-avatar" className="block text-xs font-medium text-[#35251D] mb-2">
              Profile Picture <span className="text-rose-700">*</span>
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#D4A64A]/70 bg-[#FAF7F2] flex items-center justify-center shrink-0">
                {avatarUrl && isSafeImageSrc(avatarUrl) ? (
                  <img
                    src={avatarUrl}
                    alt={name || 'Pandit preview'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-[#9B8575]" />
                )}
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="pnd-avatar"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:bg-[#FBF2E4] text-xs font-semibold text-[#701F27] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {avatarUrl ? 'Replace Photo' : 'Upload Photo'}
                </label>
                <input
                  id="pnd-avatar"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />
                <p className="text-[11px] text-[#665045]">
                  {avatarName ? `Selected: ${avatarName}` : 'JPG, JPEG, PNG, or WEBP (max 2 MB)'}
                </p>
                {imageError && <p className="text-xs text-rose-700">{imageError}</p>}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pnd-name" className="block text-xs font-medium text-[#35251D] mb-1">
                Full Name <span className="text-rose-700">*</span>
              </label>
              <input
                id="pnd-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Pt. Raghavendra Joshi"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>
            <div>
              <label htmlFor="pnd-exp" className="block text-xs font-medium text-[#35251D] mb-1">
                Years of Experience <span className="text-rose-700">*</span>
              </label>
              <input
                id="pnd-exp"
                type="number"
                min={1}
                max={80}
                required
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pnd-mobile" className="block text-xs font-medium text-[#35251D] mb-1">
                Mobile Number <span className="text-rose-700">*</span>
              </label>
              <input
                id="pnd-mobile"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="98260XXXXX"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pnd-avail" className="block text-xs font-medium text-[#35251D] mb-1">
                Availability <span className="text-rose-700">*</span>
              </label>
              <select
                id="pnd-avail"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as PanditRecord['availability'])}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              >
                <option value="AVAILABLE">Available</option>
                <option value="BUSY">Busy</option>
                <option value="ON_LEAVE">On Leave</option>
              </select>
            </div>
            <div>
              <label htmlFor="pnd-status" className="block text-xs font-medium text-[#35251D] mb-1">
                Account Status
              </label>
              <select
                id="pnd-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PanditRecord['status'])}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pnd-spec" className="block text-xs font-medium text-[#35251D] mb-1">
              Specializations (comma separated) <span className="text-rose-700">*</span>
            </label>
            <input
              id="pnd-spec"
              required
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Mangal Dosh, Kaal Sarp Dosh, Rudrabhishek"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <div>
            <label htmlFor="pnd-lang" className="block text-xs font-medium text-[#35251D] mb-1">
              Languages (comma separated) <span className="text-rose-700">*</span>
            </label>
            <input
              id="pnd-lang"
              required
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              placeholder="Hindi, Sanskrit, Marathi"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <div>
            <label htmlFor="pnd-addr" className="block text-xs font-medium text-[#35251D] mb-1">
              Address <span className="text-rose-700">*</span>
            </label>
            <input
              id="pnd-addr"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Near Mahakaleshwar Temple, Ujjain, MP"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <div>
            <label htmlFor="pnd-bio" className="block text-xs font-medium text-[#35251D] mb-1">
              Short Bio <span className="text-rose-700">*</span>
            </label>
            <textarea
              id="pnd-bio"
              required
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Experienced Vedic acharya performing traditional Ujjain rituals..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
            >
              {isEdit ? 'Save Changes' : 'Save Pandit'}
            </button>
            <Link
              to={isEdit && existing ? `/admin/pandits/${encodeURIComponent(existing.id)}` : '/admin/pandits'}
              className="px-5 py-2.5 rounded-lg border border-[#E5DDD0] text-sm font-medium text-[#35251D] hover:bg-[#FAF7F2]"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
