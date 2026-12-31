import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { homepageApi } from '../../services/homepageApi';
import {
  formatHomepageDate,
  formatHomepageError,
  validateTestimonialSubmission,
} from '../../utils/homepageRules';
import type {
  AdminTestimonialRecord,
  TestimonialStatus,
  TestimonialSummaryCounts,
} from '../../types/homepage';

export function AdminTestimonialsPage() {
  const backendEnabled = homepageApi.isEnabled();
  const [items, setItems] = useState<AdminTestimonialRecord[]>([]);
  const [summary, setSummary] = useState<TestimonialSummaryCounts>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [statusFilter, setStatusFilter] = useState<'ALL' | TestimonialStatus>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(backendEnabled);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [serviceUsed, setServiceUsed] = useState('Puja Services');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadList = useCallback(async () => {
    if (!backendEnabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await homepageApi.listAdminTestimonials({
        status: statusFilter,
        search,
        page: 1,
        limit: 50,
      });
      setItems(res.data ?? []);
      if (res.summary) setSummary(res.summary);
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setLoading(false);
    }
  }, [backendEnabled, statusFilter, search]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleStatusChange = async (id: string, status: TestimonialStatus) => {
    setActionId(id);
    setError(null);
    try {
      await homepageApi.updateAdminTestimonial(id, { status });
      await loadList();
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setActionId(null);
    }
  };

  const handleToggleFeatured = async (item: AdminTestimonialRecord) => {
    setActionId(item.id);
    setError(null);
    try {
      await homepageApi.updateAdminTestimonial(item.id, { isFeatured: !item.isFeatured });
      await loadList();
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionId(id);
    setError(null);
    try {
      await homepageApi.deleteAdminTestimonial(id);
      await loadList();
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setActionId(null);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateTestimonialSubmission({
      name,
      city,
      state: stateName,
      serviceUsed,
      rating,
      content,
    });
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    setError(null);
    try {
      await homepageApi.createAdminTestimonial({
        name: name.trim(),
        city: city.trim(),
        state: stateName.trim(),
        serviceUsed: serviceUsed.trim(),
        rating,
        content: content.trim(),
        status: 'APPROVED',
        isFeatured,
      });
      setShowAdd(false);
      setName('');
      setCity('');
      setStateName('');
      setRating(5);
      setContent('');
      setIsFeatured(false);
      setFormErrors({});
      await loadList();
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Seo
        title="Testimonials Moderation"
        description="Approve, feature, or remove customer testimonials displayed on the homepage."
        canonicalPath="/admin/testimonials"
        noIndex
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Testimonials Moderation
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Only Approved testimonials appear publicly on the homepage and Testimonials page.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Testimonial
          </button>
        </div>

        {!backendEnabled && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#D4A64A]/60 bg-[#FFF9F0] p-4 text-sm text-[#35251D]">
            <AlertCircle className="w-5 h-5 text-[#C8600D] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Backend API is not connected in this preview (VITE_API_BASE_URL is unset). Connect MongoDB and the backend server to moderate live testimonials.
            </p>
          </div>
        )}

        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: summary.total },
            { label: 'Pending Review', value: summary.pending },
            { label: 'Approved', value: summary.approved },
            { label: 'Rejected', value: summary.rejected },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#E8D9C3] rounded-xl p-4">
              <p className="text-xs text-[#665045]">{stat.label}</p>
              <p className="font-display text-2xl font-bold text-[#35251D] tabular-nums mt-1">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, city, service, or feedback..."
              className="w-full rounded-lg border border-[#E8D9C3] bg-white pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TestimonialStatus)}
            className="rounded-lg border border-[#E8D9C3] bg-white px-3.5 py-2 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="bg-white border border-[#E8D9C3] rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#665045]">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#701F27]" />
              Loading testimonials…
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#665045]">
              {backendEnabled
                ? 'No testimonials match your current filters.'
                : 'Live testimonial records appear once the backend API is connected.'}
            </div>
          ) : (
            <div className="divide-y divide-[#E8D9C3]">
              {items.map((item) => (
                <div key={item.id} className="p-5 flex flex-col lg:flex-row lg:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#665045]">
                      <span className="font-semibold text-[#35251D] text-sm">{item.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.status}</span>
                      {item.isFeatured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#701F27] font-medium">Featured</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.rating}/5</span>
                      {item.createdAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatHomepageDate(item.createdAt)}</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#35251D] mt-2 leading-relaxed">“{item.content}”</p>
                    <p className="text-xs text-[#665045] mt-1.5">
                      {[item.city, item.state, item.serviceUsed, item.email]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status !== 'APPROVED' && (
                      <button
                        type="button"
                        disabled={actionId === item.id}
                        onClick={() => void handleStatusChange(item.id, 'APPROVED')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    )}
                    {item.status !== 'REJECTED' && (
                      <button
                        type="button"
                        disabled={actionId === item.id}
                        onClick={() => void handleStatusChange(item.id, 'REJECTED')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8D9C3] text-[#35251D] hover:bg-[#FBF2E4] text-xs font-medium cursor-pointer disabled:opacity-60"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={actionId === item.id}
                      onClick={() => void handleToggleFeatured(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8D9C3] text-[#701F27] hover:bg-[#FBF2E4] text-xs font-medium cursor-pointer disabled:opacity-60"
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isFeatured ? 'fill-[#E87516] text-[#E87516]' : ''}`} />
                      {item.isFeatured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete testimonial from ${item.name}`}
                      disabled={actionId === item.id}
                      onClick={() => void handleDelete(item.id)}
                      className="p-1.5 rounded-lg border border-[#E8D9C3] text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add testimonial"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#E8D9C3] w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                Add Verified Testimonial
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg hover:bg-[#FBF2E4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3" noValidate>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Customer Name *"
                className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2 text-sm"
              />
              {formErrors.name && <p className="text-xs text-[#991B1B]">{formErrors.name}</p>}
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={serviceUsed}
                  onChange={(e) => setServiceUsed(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2 text-sm"
                >
                  <option value="Puja Services">Puja Services</option>
                  <option value="Kundli Making">Kundli Making</option>
                  <option value="Local Taxi Booking">Local Taxi Booking</option>
                  <option value="Long-Distance Cab Booking">Long-Distance Cab Booking</option>
                </select>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Customer feedback *"
                className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2 text-sm"
              />
              {formErrors.content && <p className="text-xs text-[#991B1B]">{formErrors.content}</p>}
              <label className="flex items-center gap-2 text-sm text-[#35251D]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#701F27]"
                />
                Feature on Homepage
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-lg border border-[#E8D9C3] text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !backendEnabled}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Approved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
