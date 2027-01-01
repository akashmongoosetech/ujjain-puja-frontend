import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Loader2, Trash2, Edit2, ChevronRight, X } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SafeImage } from '../../components/common/SafeImage';
import { donationApi } from '../../services/poojanApi';
import type { DonationCategory } from '../../types/donation';
import { useAppContext } from '../../context/AppContext';

const categorySchema = z.object({
  nameHindi: z.string().trim().min(2, 'Hindi name required (2+ chars)'),
  nameEnglish: z.string().trim().min(2, 'English name required (2+ chars)'),
  // Optional: server slugifies the English name when blank (create only).
  slug: z.string().trim().regex(/^([a-z0-9-]{2,60})?$/, 'Lowercase letters, numbers, hyphens only (2–60 chars)').optional(),
  descriptionHindi: z.string().trim().optional(),
  descriptionEnglish: z.string().trim().optional(),
  image: z.string().url('Valid image URL required').optional().or(z.literal('')),
  purpose: z.string().trim().optional(),
  suggestedAmounts: z.string().optional(),
  isActive: z.boolean(),
  // Default comes from useForm defaultValues (0); no zod .default() to avoid RHF input/output type mismatch.
  displayOrder: z.number(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export function AdminDonationCategoriesPage() {
  const [categories, setCategories] = useState<DonationCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<DonationCategory | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savingImage, setSavingImage] = useState<string | null>(null);
  const { showToast } = useAppContext();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      nameHindi: '',
      nameEnglish: '',
      slug: '',
      descriptionHindi: '',
      descriptionEnglish: '',
      image: '',
      purpose: '',
      suggestedAmounts: '',
      isActive: true,
      displayOrder: 0,
    },
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await donationApi.listCategoriesAdmin({ includeInactive: true });
      console.log('[AdminCategories] Loaded categories:', res.data?.length || 0);
      setCategories(res.data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load categories.';
      showToast({ type: 'error', title: 'Load failed', description: message });
      console.error('[AdminCategories] Load failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditing(null);
    reset({
      nameHindi: '', nameEnglish: '', slug: '', descriptionHindi: '', descriptionEnglish: '',
      image: '', purpose: '', suggestedAmounts: '', isActive: true, displayOrder: 0,
    });
    setOpenForm(true);
  };

  const handleEdit = (cat: DonationCategory) => {
    setEditing(cat);
    reset({
      nameHindi: cat.nameHindi,
      nameEnglish: cat.nameEnglish,
      slug: cat.slug,
      descriptionHindi: cat.descriptionHindi || '',
      descriptionEnglish: cat.descriptionEnglish || '',
      image: cat.image || '',
      purpose: cat.purpose || '',
      suggestedAmounts: (cat.suggestedAmounts || []).join(', '),
      isActive: cat.isActive,
      displayOrder: cat.displayOrder || 0,
    });
    setOpenForm(true);
  };

  const handleSave = async (values: CategoryFormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        nameHindi: values.nameHindi.trim(),
        nameEnglish: values.nameEnglish.trim(),
        slug: values.slug?.trim() || undefined,
        descriptionHindi: (values.descriptionHindi ?? '').trim(),
        descriptionEnglish: (values.descriptionEnglish ?? '').trim(),
        image: values.image?.trim() || undefined,
        purpose: values.purpose?.trim() || undefined,
        suggestedAmounts: (values.suggestedAmounts ?? '')
          .split(',')
          .map((s: string) => Number(s.trim()))
          .filter((n: number) => Number.isFinite(n) && n > 0),
        isActive: values.isActive,
        displayOrder: values.displayOrder,
      };

      if (editing) {
        await donationApi.updateCategoryAdmin(editing.id!, payload as Partial<DonationCategory>);
      } else {
        await donationApi.createCategoryAdmin(payload);
      }
      setOpenForm(false);
      setEditing(null);
      await loadCategories();
      showToast({ type: 'success', title: 'Category saved', description: editing ? 'Category updated.' : 'New category created.' });
    } catch (err) {
      if (err instanceof Error && 'status' in err) {
        const status = (err as { status?: number; code?: string; details?: unknown }).status;
        const code = (err as { status?: number; code?: string; details?: unknown }).code;
        const details = (err as { status?: number; code?: string; details?: unknown }).details;
        showToast({
          type: 'error',
          title: `Save failed (${status})`,
          description: err.message + (code ? ` [${code}]` : '') + (details ? ` ${JSON.stringify(details)}` : ''),
        });
      } else {
        const message = err instanceof Error ? err.message : 'Failed to save category.';
        showToast({ type: 'error', title: 'Save failed', description: message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (cat: DonationCategory) => {
    try {
      await donationApi.patchCategoryStatusAdmin(cat.id!, !cat.isActive);
      await loadCategories();
    } catch (err) {
      console.error('[AdminCategories] Toggle failed:', err);
      showToast({ type: 'error', title: 'Status update failed', description: err instanceof Error ? err.message : 'Failed to update status.' });
    }
  };

  const handleDelete = async (cat: DonationCategory) => {
    if (!window.confirm(`Delete "${cat.nameEnglish}" permanently? Categories referenced by donations cannot be deleted (deactivate instead).`)) return;
    try {
      await donationApi.deleteCategoryAdmin(cat.id!);
      await loadCategories();
      showToast({ type: 'success', title: 'Category deleted' });
    } catch (err) {
      console.error('[AdminCategories] Delete failed:', err);
      showToast({ type: 'error', title: 'Delete failed', description: err instanceof Error ? err.message : 'Failed to delete category.' });
    }
  };

  return (
    <>
      <Seo title="Donation Categories | Admin | Ujjayini Puja" description="Manage public donation categories - activate, deactivate, add, or edit donation causes." path="/admin/donation-categories" />
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">Donation Categories</h1>
            <p className="text-sm text-[#665045] mt-1">Manage public donation categories. Only active categories appear on the donation page.</p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold shadow-lg shadow-[#E87516]/30"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
          </div>
        ) : (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF7F2]">
                <tr>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Image</th>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Name (Hindi / English)</th>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Slug</th>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Purpose</th>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Suggested Amounts</th>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Order</th>
                  <th className="px-4 py-3 text-left text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Status</th>
                  <th className="px-4 py-3 text-right text-[11px] uppercase font-medium text-[#665045] border-b border-[#EFE6D8]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFE6]">
                {categories.map((cat) => (
                  <tr key={cat.id || cat.slug} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#EFE6D8] flex items-center justify-center">
                        <SafeImage src={cat.image || ''} alt={cat.nameEnglish} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#35251D]">{cat.nameEnglish}</p>
                      <p className="text-[11px] text-[#701F27] font-devanagari">{cat.nameHindi}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#665045]">{cat.slug}</td>
                    <td className="px-4 py-3 text-xs text-[#665045] truncate max-w-xs">{cat.purpose || '—'}</td>
                    <td className="px-4 py-3 text-xs text-[#35251D] tabular-nums">
                      {(cat.suggestedAmounts || []).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#35251D] tabular-nums">{cat.displayOrder}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleStatus(cat)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                          cat.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                        }`}
                      >
                        {cat.isActive ? <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" /> : <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />}
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleEdit(cat)}
                        className="text-[#701F27] hover:text-[#54151B] p-1.5 text-xs font-medium cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat)}
                        className="text-[#dc2626] hover:text-[#b91c1c] p-1.5 text-xs font-medium cursor-pointer ml-2"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {categories.length === 0 && (
              <div className="py-12 text-center">
                <ChevronRight className="w-8 h-8 mx-auto text-[#D4A64A]" />
                <p className="mt-4 text-sm text-[#665045]">No donation categories found.</p>
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Form Modal */}
        {openForm && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
            onClick={() => setOpenForm(false)}
          >
            <div className="bg-white border border-[#E5DDD0] rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3 border-b border-[#EFE6D8] pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#35251D]">{editing ? 'Edit Category' : 'Add Category'}</h2>
                  <p className="text-sm text-[#665045] mt-1">{editing ? 'Modify donation category details.' : 'Create a new donation category.'}</p>
                </div>
                <button type="button" onClick={() => setOpenForm(false)} className="text-[#665045] hover:text-[#35251D] p-1 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(handleSave)} noValidate className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Hindi Name <span className="text-rose-700">*</span></label>
                    <input {...register('nameHindi')} className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                    {errors.nameHindi && <p className="text-[10px] text-rose-700 mt-1">{errors.nameHindi.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">English Name <span className="text-rose-700">*</span></label>
                    <input {...register('nameEnglish')} className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                    {errors.nameEnglish && <p className="text-[10px] text-rose-700 mt-1">{errors.nameEnglish.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Slug (optional — auto-generated from English name)</label>
                    <input {...register('slug')} className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" placeholder="gau-seva" />
                    {errors.slug && <p className="text-[10px] text-rose-700 mt-1">{errors.slug.message}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Description (Hindi)</label>
                    <textarea {...register('descriptionHindi')} rows={2} className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Description (English)</label>
                    <textarea {...register('descriptionEnglish')} rows={2} className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Image URL</label>
                    <input {...register('image')} type="url" className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Purpose</label>
                    <textarea {...register('purpose')} rows={2} className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Suggested Amounts (comma-separated)</label>
                    <input {...register('suggestedAmounts')} placeholder="501, 1001, 5001" className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#35251D] mb-1">Display Order</label>
                    <input {...register('displayOrder', { valueAsNumber: true })} type="number" className="w-full px-3 py-2 rounded-lg border bg-[#FAF7F2] text-sm border-[#E5DDD0]" />
                  </div>
                  <div>
                    <div className="flex items-start gap-2">
                      <input {...register('isActive')} type="checkbox" className="w-4 h-4 rounded border-[#E5DDD0] text-[#E87516] focus:ring-[#E87516] bg-[#FAF7F2] mt-0.5" />
                      <label className="text-sm text-[#35251D] cursor-pointer">Active (visible on public donation page)</label>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-[#EFE6D8]">
                  <button type="button" onClick={() => setOpenForm(false)} className="px-5 py-2 rounded-lg border border-[#E5DDD0] text-[#35251D] font-medium hover:bg-[#FAF7F2]">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className={`px-6 py-2 rounded-lg text-white font-semibold transition-all disabled:opacity-50 ${submitting ? 'bg-[#E5DDD0]' : 'bg-[#E87516] hover:bg-[#C8600D]'}`}>
                    {submitting ? 'Saving…' : 'Save Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
