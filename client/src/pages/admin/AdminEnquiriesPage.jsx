import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, Download, X, CheckCircle2, AlertCircle, Send, Loader2 } from 'lucide-react';
import {
  listEnquiries,
  listFounders,
  getEnquiry,
  updateEnquiryStatus,
  assignEnquiry,
  addEnquiryNote,
  promoteEnquiryToDeal,
  exportEnquiriesCsv,
} from '../../services/adminService';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { EASE_PREMIUM } from '../../components/ui/MotionPrimitives';

const STATUSES = ['NEW', 'ASSIGNED', 'CONTACTED', 'FOLLOW_UP', 'INTERESTED', 'CONVERTED', 'CLOSED'];
const CATEGORIES = ['ALL', 'STUDENT', 'COLLEGE', 'CORPORATE', 'TRAINING', 'GENERAL'];

const STATUS_BADGE = {
  NEW: 'blue',
  ASSIGNED: 'neutral',
  CONTACTED: 'blue',
  FOLLOW_UP: 'pink',
  INTERESTED: 'emerald',
  CONVERTED: 'emeraldSolid',
  CLOSED: 'neutral',
};

const CAT_BADGE = {
  STUDENT: 'ivory',
  COLLEGE: 'emerald',
  CORPORATE: 'gold',
  TRAINING: 'gold',
  GENERAL: 'neutral',
};

export function AdminEnquiriesPage() {
  const { admin } = useAdminAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  // All 4 founders hold equal SUPER_ADMIN permissions
  const canAssign = admin?.role === 'SUPER_ADMIN';

  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [enquiries, setEnquiries] = useState([]);
  const [founders, setFounders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const [selected, setSelected] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const loadData = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await listEnquiries({
          category,
          status,
          search: search.trim() || undefined,
          page,
          limit: 20,
        });
        setEnquiries(res.enquiries || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      } finally {
        setLoading(false);
      }
    },
    [category, status, search]
  );

  useEffect(() => {
    listFounders().then(setFounders).catch(() => {});
  }, []);

  useEffect(() => {
    loadData(1);
  }, [loadData]);

  useEffect(() => {
    const openId = searchParams.get('open');
    if (openId) {
      getEnquiry(openId).then(setSelected).catch(() => {});
    }
  }, [searchParams]);

  const handleStatusChange = async (id, nextStatus) => {
    const updated = await updateEnquiryStatus(id, { status: nextStatus });
    setEnquiries((list) => list.map((e) => (e._id === id ? updated : e)));
    if (selected?._id === id) setSelected(updated);
    showToast(`Status updated to ${nextStatus}`);
  };

  const handleAssignChange = async (id, adminId) => {
    if (!adminId) return;
    const updated = await assignEnquiry(id, { adminId });
    setEnquiries((list) => list.map((e) => (e._id === id ? updated : e)));
    if (selected?._id === id) setSelected(updated);
    showToast('Enquiry assigned successfully.');
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim() || !selected) return;
    setSavingNote(true);
    try {
      const updated = await addEnquiryNote(selected._id, noteInput.trim());
      setSelected(updated);
      setEnquiries((list) => list.map((item) => (item._id === updated._id ? updated : item)));
      setNoteInput('');
      showToast('Internal note saved.');
    } finally {
      setSavingNote(false);
    }
  };

  const closeDrawer = () => {
    setSelected(null);
    if (searchParams.get('open')) {
      const next = new URLSearchParams(searchParams);
      next.delete('open');
      setSearchParams(next);
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#c8eee2] bg-[#E6F7F2] px-4 py-2.5 text-sm font-semibold text-[#0F766E] shadow-lg"
        >
          {toast}
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
            Enquiry Management
          </h1>
          <p className="text-[0.86rem] text-[#718096]">
            {pagination.total} total matching records
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => exportEnquiriesCsv({ category, status, search: search.trim() || undefined })}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export Filtered CSV
        </Button>
      </div>

      {/* Filters Panel */}
      <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-4 shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] rounded-full border px-3.5 py-1 text-[0.78rem] font-semibold transition-colors ${
                  category === cat
                    ? 'border-[#123B45] bg-[#123B45] text-white'
                    : 'border-[#E8EDF2] bg-white text-[#718096] hover:text-[#123B45]'
                }`}
              >
                {cat === 'ALL' ? 'All' : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, name, email..."
                aria-label="Search enquiries"
                className="min-h-[40px] w-full rounded-[9px] border border-[#E8EDF2] bg-[#F7FAFC] pl-9 pr-3 text-[0.84rem] focus:border-[#123B45] focus:bg-white focus:outline-none sm:w-[240px]"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="min-h-[40px] rounded-[9px] border border-[#E8EDF2] bg-white px-3 text-[0.84rem] text-[#123B45]"
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <DataTable
          label="Enquiries table"
          loading={loading}
          rows={enquiries}
          rowKey={(e) => e._id}
          emptyTitle="No enquiries match your filters"
          emptyDescription="Try resetting the category or status filter."
          columns={[
            { label: 'Reference / Contact' },
            { label: 'Category' },
            { label: 'Status' },
            { label: 'Assigned Founder' },
            { label: 'Actions', className: 'text-right' },
          ]}
          renderRow={(e) => (
            <tr key={e._id} className="transition-colors hover:bg-[#F7FAFC]/80">
              <td className="px-4 py-3.5">
                <p className="tabular-nums font-semibold text-[#123B45]">{e.referenceId}</p>
                <p className="text-[0.8rem] text-[#293638]">
                  {e.contactName}
                  {e.organizationName ? ` · ${e.organizationName}` : ''}
                </p>
                <p className="text-[0.74rem] text-[#718096]">{e.email}</p>
              </td>
              <td className="px-4 py-3.5">
                <Badge tone={CAT_BADGE[e.category] || 'neutral'}>{e.category}</Badge>
              </td>
              <td className="px-4 py-3.5">
                <select
                  aria-label={`Status for ${e.referenceId}`}
                  value={e.status}
                  onChange={(ev) => handleStatusChange(e._id, ev.target.value)}
                  className="rounded-lg border border-[#E8EDF2] bg-white px-2.5 py-1.5 text-[0.78rem] font-semibold text-[#123B45]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3.5">
                {canAssign ? (
                  <select
                    aria-label={`Assign founder for ${e.referenceId}`}
                    value={e.assignedTo?._id || ''}
                    onChange={(ev) => handleAssignChange(e._id, ev.target.value)}
                    className="rounded-lg border border-[#E8EDF2] bg-white px-2.5 py-1.5 text-[0.8rem] text-[#293638]"
                  >
                    <option value="">Unassigned</option>
                    {founders.map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.title || f.fullName}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-[0.82rem] text-[#293638]">
                    {e.assignedTo?.title || e.assignedTo?.fullName || 'Unassigned'}
                  </span>
                )}
              </td>
              <td className="px-4 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => setSelected(e)}
                  className="rounded-lg border border-[#E8EDF2] bg-white px-3 py-1.5 text-[0.8rem] font-semibold text-[#123B45] transition-colors hover:bg-[#EAF3FF]"
                >
                  View Details
                </button>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Slide-Over Enquiry Detail Drawer (Concept 3) */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Enquiry detail drawer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="absolute inset-0 bg-[#123B45]/20 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="relative z-10 flex h-full w-full max-w-[480px] flex-col border-l border-[#E8EDF2] bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-[#E8EDF2] px-6 py-5">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                    Selected Enquiry
                  </p>
                  <h2 className="tabular-nums mt-0.5 text-[1.2rem] font-bold text-[#123B45]">
                    {selected.referenceId}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone={CAT_BADGE[selected.category] || 'neutral'}>{selected.category}</Badge>
                    <Badge tone={STATUS_BADGE[selected.status] || 'neutral'}>{selected.status}</Badge>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close detail drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8EDF2] text-[#718096] hover:text-[#123B45]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {/* Email Delivery Audit Badges */}
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold ${
                      selected.emailDelivery?.foundersNotified
                        ? 'border-[#c8eee2] bg-[#E6F7F2] text-[#0F766E]'
                        : 'border-[#f9d0e6] bg-[#FCE7F3] text-[#9D174D]'
                    }`}
                  >
                    {selected.emailDelivery?.foundersNotified ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5" />
                    )}
                    {selected.emailDelivery?.foundersNotified
                      ? 'Founders Notified'
                      : 'Founder Alert Pending / SMTP Off'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold ${
                      selected.emailDelivery?.confirmationSent
                        ? 'border-[#c8eee2] bg-[#E6F7F2] text-[#0F766E]'
                        : 'border-[#E8EDF2] bg-[#F7FAFC] text-[#718096]'
                    }`}
                  >
                    {selected.emailDelivery?.confirmationSent
                      ? 'Confirmation Sent'
                      : 'Confirmation Not Sent'}
                  </span>
                </div>

                {/* Contact Info Grid */}
                <div className="grid grid-cols-2 gap-3 rounded-[14px] border border-[#E8EDF2] bg-[#F7FAFC]/65 p-4 text-[0.83rem]">
                  <div>
                    <p className="text-[0.68rem] uppercase text-[#718096]">Contact</p>
                    <p className="mt-0.5 font-semibold text-[#123B45]">{selected.contactName}</p>
                  </div>
                  <div>
                    <p className="text-[0.68rem] uppercase text-[#718096]">Phone</p>
                    <p className="mt-0.5 font-semibold text-[#123B45]">{selected.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[0.68rem] uppercase text-[#718096]">Email</p>
                    <p className="mt-0.5 font-semibold text-[#123B45]">{selected.email}</p>
                  </div>
                  {(selected.organizationName || selected.collegeName) && (
                    <div className="col-span-2">
                      <p className="text-[0.68rem] uppercase text-[#718096]">Organization / College</p>
                      <p className="mt-0.5 font-medium text-[#293638]">
                        {selected.organizationName || selected.collegeName}
                      </p>
                    </div>
                  )}
                  <div className="col-span-2">
                    <p className="text-[0.68rem] uppercase text-[#718096]">Message</p>
                    <p className="mt-1 leading-relaxed text-[#293638]">{selected.message}</p>
                  </div>
                </div>

                {/* Promote Enquiry into 9-Stage Business Workflow Deal */}
                <Button
                  variant="gold"
                  size="sm"
                  className="w-full"
                  onClick={async () => {
                    try {
                      const deal = await promoteEnquiryToDeal(selected._id);
                      showToast(`Promoted to workflow deal ${deal.referenceId}`);
                    } catch {
                      showToast('Unable to promote enquiry.');
                    }
                  }}
                >
                  Promote to 9-Stage Business Workflow Deal
                </Button>

                {/* Internal Founder Notes */}
                <div>
                  <h3 className="text-[0.86rem] font-semibold text-[#123B45]">Internal Founder Notes</h3>
                  <form onSubmit={handleAddNote} className="mt-2.5 flex flex-col gap-2">
                    <textarea
                      rows={3}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add coordination note for founders..."
                      className="w-full rounded-[10px] border border-[#cbd5e1] bg-white p-3 text-[0.86rem] focus:border-[#123B45] focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <Button type="submit" size="sm" disabled={savingNote}>
                        {savingNote ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                        Save Note
                      </Button>
                    </div>
                  </form>
                  <div className="mt-3 space-y-2">
                    {(selected.notes || []).length === 0 ? (
                      <p className="text-[0.8rem] text-[#718096]">No internal notes yet.</p>
                    ) : (
                      selected.notes.map((n) => (
                        <div key={n._id} className="rounded-xl border border-[#E8EDF2] bg-[#F7FAFC] p-3">
                          <p className="text-[0.83rem] text-[#293638]">{n.content}</p>
                          <p className="mt-1 text-[0.68rem] text-[#718096]">
                            {n.addedByName || n.addedByRole} &middot; {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Status History */}
                <div className="border-t border-[#E8EDF2] pt-4">
                  <h3 className="text-[0.86rem] font-semibold text-[#123B45]">Status History</h3>
                  <div className="mt-3 space-y-2.5">
                    {(selected.statusHistory || []).map((h, i) => (
                      <div key={h._id || i} className="flex items-start gap-2.5 text-[0.8rem]">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#19A987]" />
                        <div>
                          <p className="font-semibold text-[#123B45]">
                            {h.status}{' '}
                            <span className="font-normal text-[#718096]">
                              by {h.changedByName || h.changedByRole}
                            </span>
                          </p>
                          {h.note && <p className="text-[#293638]">{h.note}</p>}
                          <p className="text-[0.68rem] text-[#718096]">
                            {new Date(h.changedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default AdminEnquiriesPage;
