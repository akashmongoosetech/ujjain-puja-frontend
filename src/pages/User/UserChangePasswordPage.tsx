import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useAppContext } from '../../context/AppContext';

export function UserChangePasswordPage() {
  const { changePassword } = useUserAuth();
  const { showToast } = useAppContext();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }
    const result = await changePassword(currentPassword, newPassword);
    if (!result.ok) {
      setError(result.error ?? 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast({
      type: 'success',
      title: 'Password Updated',
      description: 'Your account password has been updated.',
    });
  };

  return (
    <>
      <Seo
        title="Change Password | Ujjain Puja"
        description="Update your Ujjain Puja devotee account password."
        path="/user/change-password"
      />

      <div className="max-w-lg space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Change Password
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Verify your current password before choosing a new one.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-4"
        >
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="pw-current" className="block text-xs font-medium text-[#35251D] mb-1">
              Current Password
            </label>
            <div className="relative">
              <input
                id="pw-current"
                type={show ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Hide passwords' : 'Show passwords'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#665045] cursor-pointer"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="pw-new" className="block text-xs font-medium text-[#35251D] mb-1">
              New Password
            </label>
            <input
              id="pw-new"
              type={show ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
            />
          </div>

          <div>
            <label htmlFor="pw-confirm" className="block text-xs font-medium text-[#35251D] mb-1">
              Confirm New Password
            </label>
            <input
              id="pw-confirm"
              type={show ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </div>
    </>
  );
}
