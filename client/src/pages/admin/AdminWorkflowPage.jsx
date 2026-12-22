import React, { useEffect, useState } from 'react';
import { Plus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BUSINESS_WORKFLOW_STAGES } from '../../data/siteData';
import { listDeals, createDeal, updateDeal, listFounders } from '../../services/adminService';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const VERTICAL_OPTIONS = ['TRAINING', 'PLACEMENT', 'INDUSTRY_CONNECT'];
const CLIENT_TYPES = ['COLLEGE', 'CORPORATE', 'STUDENT_COHORT'];

export function AdminWorkflowPage() {
  const [deals, setDeals] = useState([]);
  const [founders, setFounders] = useState([]);
  const [stageFilter, setStageFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    title: '',
    vertical: 'TRAINING',
    clientType: 'COLLEGE',
    organizationName: '',
    contactName: '',
    email: '',
    phone: '',
    proposedValue: '',
    nextTask: '',
    nextTaskDue: '',
  });
  const [stageUpdate, setStageUpdate] = useState({ stage: '', nextTask: '', note: '' });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ds, fs] = await Promise.all([listDeals(), listFounders()]);
      setDeals(ds || []);
      setFounders(fs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createDeal({
      ...form,
      proposedValue: Number(form.proposedValue) || 0,
      stage: 'ENQUIRY',
    });
    setCreateOpen(false);
    setForm({
      title: '', vertical: 'TRAINING', clientType: 'COLLEGE', organizationName: '',
      contactName: '', email: '', phone: '', proposedValue: '', nextTask: '', nextTaskDue: '',
    });
    notify('Business deal created in 9-stage pipeline.');
    await loadAll();
  };

  const openStageModal = (deal) => {
    setSelectedDeal(deal);
    setStageUpdate({ stage: deal.stage, nextTask: deal.nextTask || '', note: '' });
  };

  const handleUpdateStage = async (e) => {
    e.preventDefault();
    if (!selectedDeal) return;
    await updateDeal(selectedDeal._id, stageUpdate);
    setSelectedDeal(null);
    notify('Deal stage updated and logged.');
    await loadAll();
  };

  const filtered = stageFilter === 'ALL' ? deals : deals.filter((d) => d.stage === stageFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            9-Stage Business Workflow Pipeline
          </h1>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Track engagements from Enquiry through Agreement, Delivery, Invoice, Payment, and Completion.
            Proposed values are pipeline estimates only — never auto-counted as revenue.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Business Deal
        </Button>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* 9-Stage Horizontal Filter Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-10">
        <button
          type="button"
          onClick={() => setStageFilter('ALL')}
          className={`rounded-[12px] border p-3 text-left transition-colors ${
            stageFilter === 'ALL' ? 'border-[#183B35] bg-[#183B35] text-white' : 'border-[#E5E1D8] bg-white text-[#183B35] hover:border-[#C6A96B]'
          }`}
        >
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.06em] opacity-80">All</p>
          <p className="tabular-nums mt-1 font-display text-[1.3rem] font-bold">{deals.length}</p>
        </button>
        {BUSINESS_WORKFLOW_STAGES.map((st, idx) => {
          const count = deals.filter((d) => d.stage === st.key).length;
          const active = stageFilter === st.key;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setStageFilter(st.key)}
              className={`rounded-[12px] border p-3 text-left transition-colors ${
                active ? 'border-[#183B35] bg-[#183B35] text-white' : 'border-[#E5E1D8] bg-white text-[#183B35] hover:border-[#C6A96B]'
              }`}
            >
              <p className={`text-[0.62rem] font-semibold uppercase tracking-[0.05em] ${active ? 'text-[#C6A96B]' : 'text-[#7C6330]'}`}>
                {String(idx + 1).padStart(2, '0')} · {st.label}
              </p>
              <p className="tabular-nums mt-1 font-display text-[1.3rem] font-bold">{count}</p>
            </button>
          );
        })}
      </div>

      {/* Deals List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-8 text-center text-sm text-[#5D645F]">
            Loading workflow deals...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-10 text-center">
            <p className="font-semibold text-[#183B35]">No deals in this stage</p>
            <p className="mt-1 text-sm text-[#5D645F]">
              Promote an enquiry from Enquiries CRM or create a new business deal above.
            </p>
          </div>
        ) : (
          filtered.map((deal) => {
            const idx = BUSINESS_WORKFLOW_STAGES.findIndex((s) => s.key === deal.stage);
            const nextStage = idx >= 0 && idx < BUSINESS_WORKFLOW_STAGES.length - 1 ? BUSINESS_WORKFLOW_STAGES[idx + 1] : null;
            return (
              <div key={deal._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5 transition-colors hover:border-[#C6A96B]">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-[0.75rem] font-bold text-[#7C6330]">{deal.referenceId}</span>
                      <Badge tone={deal.stage === 'COMPLETION' ? 'emerald' : 'gold'}>{deal.stage.replace('_', ' ')}</Badge>
                      <Badge tone="ivory">{deal.vertical}</Badge>
                      <Badge tone="neutral">{deal.clientType}</Badge>
                    </div>
                    <h2 className="text-[1.08rem] font-semibold text-[#183B35]">{deal.title}</h2>
                    <p className="text-[0.83rem] text-[#5D645F]">
                      {deal.organizationName || deal.contactName} &middot; Contact: {deal.contactName}
                      {deal.assignedFounder?.fullName ? ` · Owner: ${deal.assignedFounder.fullName}` : ''}
                    </p>
                    {deal.nextTask && (
                      <p className="text-[0.8rem] text-[#183B35]">
                        <strong>Next Task:</strong> {deal.nextTask}
                        {deal.nextTaskDue ? ` (Due ${new Date(deal.nextTaskDue).toLocaleDateString()})` : ''}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {deal.proposedValue > 0 && (
                      <div className="rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] px-3 py-1.5 text-right">
                        <p className="text-[0.62rem] font-semibold uppercase text-[#5D645F]">Est. Proposal (Not Rev.)</p>
                        <p className="tabular-nums text-[0.88rem] font-bold text-[#183B35]">
                          ₹{Number(deal.proposedValue).toLocaleString('en-IN')}
                        </p>
                      </div>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => openStageModal(deal)}>
                      Update Stage / Notes
                    </Button>
                    {nextStage && (
                      <Button
                        size="sm"
                        onClick={async () => {
                          await updateDeal(deal._id, { stage: nextStage.key, note: `Advanced to ${nextStage.label}` });
                          notify(`Moved ${deal.referenceId} to ${nextStage.label}.`);
                          await loadAll();
                        }}
                      >
                        {nextStage.label}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Business Deal">
        <form onSubmit={handleCreate} className="space-y-4">
          <InputField id="dl-title" label="Engagement Title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <SelectField id="dl-vert" label="Vertical" options={VERTICAL_OPTIONS} value={form.vertical} onChange={(e) => setForm((p) => ({ ...p, vertical: e.target.value }))} />
            <SelectField id="dl-ct" label="Client Type" options={CLIENT_TYPES} value={form.clientType} onChange={(e) => setForm((p) => ({ ...p, clientType: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="dl-org" label="Organization Name" value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} />
            <InputField id="dl-con" label="Contact Person" required value={form.contactName} onChange={(e) => setForm((p) => ({ ...p, contactName: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="dl-val" label="Proposed Value (INR — Estimate Only)" type="number" value={form.proposedValue} onChange={(e) => setForm((p) => ({ ...p, proposedValue: e.target.value }))} />
            <InputField id="dl-due" label="Next Task Due Date" type="date" value={form.nextTaskDue} onChange={(e) => setForm((p) => ({ ...p, nextTaskDue: e.target.value }))} />
          </div>
          <InputField id="dl-task" label="Next Action / Task" placeholder="e.g., Prepare scope proposal" value={form.nextTask} onChange={(e) => setForm((p) => ({ ...p, nextTask: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Deal</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(selectedDeal)} onClose={() => setSelectedDeal(null)} title={`Update Stage — ${selectedDeal?.referenceId || ''}`}>
        {selectedDeal && (
          <form onSubmit={handleUpdateStage} className="space-y-4">
            <SelectField
              id="du-stage"
              label="Workflow Stage"
              options={BUSINESS_WORKFLOW_STAGES.map((s) => s.key)}
              value={stageUpdate.stage}
              onChange={(e) => setStageUpdate((p) => ({ ...p, stage: e.target.value }))}
            />
            <InputField
              id="du-task"
              label="Next Task"
              value={stageUpdate.nextTask}
              onChange={(e) => setStageUpdate((p) => ({ ...p, nextTask: e.target.value }))}
            />
            <TextareaField
              id="du-note"
              label="Audit Note"
              rows={3}
              placeholder="Document progress, call outcome, or agreement details..."
              value={stageUpdate.note}
              onChange={(e) => setStageUpdate((p) => ({ ...p, note: e.target.value }))}
            />
            <div className="max-h-36 overflow-y-auto rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] p-3 text-[0.76rem]">
              <p className="font-semibold text-[#183B35]">Stage History</p>
              <ul className="mt-1.5 space-y-1 text-[#5D645F]">
                {(selectedDeal.stageHistory || []).map((h, i) => (
                  <li key={h._id || i}>
                    <strong className="text-[#183B35]">{h.stage}</strong> — {h.note || 'Updated'} ({h.changedByName})
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedDeal(null)}>Cancel</Button>
              <Button type="submit">Save Update</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
export default AdminWorkflowPage;
