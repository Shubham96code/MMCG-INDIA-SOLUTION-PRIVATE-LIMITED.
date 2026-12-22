import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Award, History, Search } from 'lucide-react';
import {
  listAdminApplications,
  updateAdminApplicationStatus,
  scheduleAdminInterview,
  updateAdminInterview,
  listAdminAgreements,
  createAdminPlacement,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const STAGES = ['APPLIED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'PLACED', 'REJECTED'];

export function AdminApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [toast, setToast] = useState('');

  const [interviewTarget, setInterviewTarget] = useState(null);
  const [intForm, setIntForm] = useState({ roundName: 'Technical Round 1', scheduledAt: '', mode: 'Online', locationOrLink: '', interviewerName: '' });

  const [resultTarget, setResultTarget] = useState(null);
  const [resForm, setResForm] = useState({ status: 'COMPLETED', result: 'PASSED', feedback: '' });

  const [historyTarget, setHistoryTarget] = useState(null);

  const [placementTarget, setPlacementTarget] = useState(null);
  const [plcForm, setPlcForm] = useState({ agreement: '', offeredAnnualCtc: '', recruitmentFee: '', joiningDate: '', placementStatus: 'OFFER_ACCEPTED', notes: '' });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [a, ag] = await Promise.all([listAdminApplications(), listAdminAgreements()]);
      setApplications(a || []);
      setAgreements(ag || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStageChange = async (appId, status) => {
    await updateAdminApplicationStatus(appId, { status });
    notify(`Application moved to ${status.replace(/_/g, ' ')}.`);
    await load();
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!interviewTarget || !intForm.scheduledAt) return;
    await scheduleAdminInterview(interviewTarget._id, intForm);
    setInterviewTarget(null);
    setIntForm({ roundName: 'Technical Round 1', scheduledAt: '', mode: 'Online', locationOrLink: '', interviewerName: '' });
    notify('Interview scheduled and candidate notified.');
    await load();
  };

  const handleUpdateResult = async (e) => {
    e.preventDefault();
    if (!resultTarget) return;
    await updateAdminInterview(resultTarget.app._id, resultTarget.round._id, resForm);
    setResultTarget(null);
    notify('Interview result recorded.');
    await load();
  };

  const handleCreatePlacement = async (e) => {
    e.preventDefault();
    if (!placementTarget) return;
    const job = placementTarget.job || {};
    await createAdminPlacement({
      application: placementTarget._id,
      candidate: placementTarget.portalUser?._id || placementTarget.portalUser || null,
      candidateName: placementTarget.fullName,
      candidateEmail: placementTarget.email,
      company: job.company || null,
      companyName: job.companyName || 'Employer',
      job: job._id || null,
      jobTitle: job.title || placementTarget.roleInterest || 'Role',
      agreement: plcForm.agreement || null,
      offeredAnnualCtc: plcForm.offeredAnnualCtc ? Number(plcForm.offeredAnnualCtc) : null,
      recruitmentFee: plcForm.recruitmentFee ? Number(plcForm.recruitmentFee) : 0,
      joiningDate: plcForm.joiningDate || null,
      placementStatus: plcForm.placementStatus,
      notes: plcForm.notes,
    });
    setPlacementTarget(null);
    setPlcForm({ agreement: '', offeredAnnualCtc: '', recruitmentFee: '', joiningDate: '', placementStatus: 'OFFER_ACCEPTED', notes: '' });
    notify('Placement record created.');
    await load();
  };

  const filtered = applications.filter((a) => {
    if (stageFilter !== 'ALL' && a.status !== stageFilter) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${a.referenceId} ${a.fullName} ${a.email} ${a.job?.title || a.roleInterest} ${a.job?.companyName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
          Applications &amp; Interview Pipeline
        </h1>
        <p className="text-[0.86rem] text-[#5D645F]">
          Review candidates, schedule interviews, record results, and convert selected candidates into verified placements.
        </p>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-[16px] border border-[#E5E1D8] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5D645F]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search candidate, ref ID, role, or company..." className="h-10 w-full rounded-[9px] border border-[#E5E1D8] bg-[#F7F5EF] pl-9 pr-3 text-sm focus:border-[#183B35] focus:bg-white focus:outline-none" />
        </div>
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-10 rounded-[9px] border border-[#E5E1D8] bg-white px-3 text-sm">
          <option value="ALL">All Stages</option>
          {STAGES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        <DataTable
          label="Applications table"
          loading={loading}
          rows={filtered}
          rowKey={(a) => a._id}
          emptyTitle="No applications found"
          columns={[
            { label: 'Candidate / Ref' },
            { label: 'Role & Company' },
            { label: 'Stage' },
            { label: 'Interviews' },
            { label: 'Actions', className: 'text-right' },
          ]}
          renderRow={(a) => (
            <tr key={a._id} className="hover:bg-[#F7F5EF]/50">
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#183B35]">{a.fullName}</p>
                <p className="text-[0.74rem] text-[#5D645F]">{a.referenceId} · {a.email}</p>
              </td>
              <td className="px-4 py-3.5 text-[0.83rem]">
                <p className="font-medium text-[#252925]">{a.job?.title || a.roleInterest}</p>
                <p className="text-[0.74rem] text-[#5D645F]">{a.job?.companyName || '—'}</p>
              </td>
              <td className="px-4 py-3.5">
                <select
                  aria-label={`Stage for ${a.fullName}`}
                  value={a.status}
                  onChange={(e) => handleStageChange(a._id, e.target.value)}
                  className="h-8 rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] px-2 text-xs font-semibold text-[#183B35]"
                >
                  {STAGES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </td>
              <td className="px-4 py-3.5">
                {(a.interviews || []).length === 0 ? (
                  <span className="text-xs text-[#5D645F]">None</span>
                ) : (
                  <div className="space-y-1">
                    {a.interviews.map((r) => (
                      <button
                        key={r._id}
                        type="button"
                        onClick={() => { setResultTarget({ app: a, round: r }); setResForm({ status: r.status || 'COMPLETED', result: r.result || 'PASSED', feedback: r.feedback || '' }); }}
                        className="block text-left text-[0.72rem] font-medium text-[#183B35] underline decoration-[#C6A96B] underline-offset-2"
                      >
                        {r.roundName} ({r.result})
                      </button>
                    ))}
                  </div>
                )}
              </td>
              <td className="px-4 py-3.5 text-right">
                <div className="inline-flex flex-wrap justify-end gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => setInterviewTarget(a)}>
                    <Calendar className="h-3.5 w-3.5" />
                    Interview
                  </Button>
                  {!a.placement && (
                    <Button size="sm" variant="primary" onClick={() => setPlacementTarget(a)}>
                      <Award className="h-3.5 w-3.5" />
                      Place
                    </Button>
                  )}
                  <button type="button" onClick={() => setHistoryTarget(a)} aria-label="View history" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#5D645F] hover:text-[#183B35]">
                    <History className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Schedule Interview Modal */}
      <Modal open={Boolean(interviewTarget)} onClose={() => setInterviewTarget(null)} title={`Schedule Interview — ${interviewTarget?.fullName || ''}`}>
        <form onSubmit={handleScheduleInterview} className="space-y-3.5">
          <InputField id="int-round" label="Round Name" required value={intForm.roundName} onChange={(e) => setIntForm((p) => ({ ...p, roundName: e.target.value }))} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="int-at" label="Date & Time" type="datetime-local" required value={intForm.scheduledAt} onChange={(e) => setIntForm((p) => ({ ...p, scheduledAt: e.target.value }))} />
            <SelectField id="int-mode" label="Mode" options={['Online', 'In-Person', 'Phone']} value={intForm.mode} onChange={(e) => setIntForm((p) => ({ ...p, mode: e.target.value }))} />
          </div>
          <InputField id="int-link" label="Meeting Link / Venue" value={intForm.locationOrLink} onChange={(e) => setIntForm((p) => ({ ...p, locationOrLink: e.target.value }))} />
          <InputField id="int-panel" label="Interviewer Name" value={intForm.interviewerName} onChange={(e) => setIntForm((p) => ({ ...p, interviewerName: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setInterviewTarget(null)}>Cancel</Button>
            <Button type="submit">Schedule &amp; Notify Candidate</Button>
          </div>
        </form>
      </Modal>

      {/* Interview Result Modal */}
      <Modal open={Boolean(resultTarget)} onClose={() => setResultTarget(null)} title={`Update Round — ${resultTarget?.round?.roundName || ''}`}>
        <form onSubmit={handleUpdateResult} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <SelectField id="ir-st" label="Status" options={['SCHEDULED', 'COMPLETED', 'RESCHEDULED', 'CANCELLED']} value={resForm.status} onChange={(e) => setResForm((p) => ({ ...p, status: e.target.value }))} />
            <SelectField id="ir-res" label="Result" options={['PENDING', 'PASSED', 'FAILED', 'ON_HOLD']} value={resForm.result} onChange={(e) => setResForm((p) => ({ ...p, result: e.target.value }))} />
          </div>
          <TextareaField id="ir-fb" label="Interviewer Feedback" rows={3} value={resForm.feedback} onChange={(e) => setResForm((p) => ({ ...p, feedback: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setResultTarget(null)}>Cancel</Button>
            <Button type="submit">Save Result</Button>
          </div>
        </form>
      </Modal>

      {/* Convert to Placement Modal */}
      <Modal open={Boolean(placementTarget)} onClose={() => setPlacementTarget(null)} title={`Convert to Placement — ${placementTarget?.fullName || ''}`}>
        <form onSubmit={handleCreatePlacement} className="space-y-3.5">
          <p className="rounded-lg bg-[#F7F5EF] p-3 text-xs text-[#5D645F]">
            Fees are strictly derived from the selected employer agreement or explicit founder input — never auto-assumed.
          </p>
          <SelectField
            id="pl-agr"
            label="Employer Agreement (Optional)"
            options={[
              { value: '', label: 'Manual / Custom agreed fee' },
              ...agreements.map((ag) => ({
                value: ag._id,
                label: `${ag.companyName} — ${ag.feeType === 'FIXED' ? `Fixed ₹${ag.fixedFeeAmount}` : `${ag.percentageRate}% CTC`}`,
              })),
            ]}
            value={plcForm.agreement}
            onChange={(e) => setPlcForm((p) => ({ ...p, agreement: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="pl-ctc" label="Offered Annual CTC (INR)" type="number" min="0" value={plcForm.offeredAnnualCtc} onChange={(e) => setPlcForm((p) => ({ ...p, offeredAnnualCtc: e.target.value }))} />
            <InputField id="pl-fee" label="Explicit Fee Override (INR)" type="number" min="0" value={plcForm.recruitmentFee} onChange={(e) => setPlcForm((p) => ({ ...p, recruitmentFee: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="pl-jd" label="Joining Date" type="date" value={plcForm.joiningDate} onChange={(e) => setPlcForm((p) => ({ ...p, joiningDate: e.target.value }))} />
            <SelectField id="pl-st" label="Placement Status" options={['OFFER_ACCEPTED', 'JOINING_CONFIRMED', 'VERIFIED_PLACED', 'JOINING_DELAYED']} value={plcForm.placementStatus} onChange={(e) => setPlcForm((p) => ({ ...p, placementStatus: e.target.value }))} />
          </div>
          <TextareaField id="pl-notes" label="Notes" rows={2} value={plcForm.notes} onChange={(e) => setPlcForm((p) => ({ ...p, notes: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setPlacementTarget(null)}>Cancel</Button>
            <Button type="submit">Create Placement Record</Button>
          </div>
        </form>
      </Modal>

      {/* Status History Modal */}
      <Modal open={Boolean(historyTarget)} onClose={() => setHistoryTarget(null)} title={`Application History — ${historyTarget?.referenceId || ''}`}>
        <div className="space-y-2.5">
          {(historyTarget?.statusHistory || []).map((h, i) => (
            <div key={i} className="rounded-xl bg-[#F7F5EF] p-3 text-[0.83rem]">
              <div className="flex justify-between gap-2">
                <Badge tone="gold">{(h.status || '').replace(/_/g, ' ')}</Badge>
                <span className="text-[0.72rem] text-[#5D645F]">{new Date(h.changedAt).toLocaleString()}</span>
              </div>
              {h.note && <p className="mt-1.5 text-[#252925]">{h.note}</p>}
              <p className="mt-0.5 text-[0.72rem] text-[#5D645F]">By: {h.changedByLabel || 'System'}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
export default AdminApplicationsPage;
