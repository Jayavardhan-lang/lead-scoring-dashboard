import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, CheckCircle2, Clock, AlertCircle, Loader2, CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../services/api';
import LeadBadge from '../components/LeadBadge';
import EmptyState from '../components/EmptyState';

const STATUS_COLORS = {
  Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  Missed: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const FollowUps = () => {
  const [missed, setMissed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({ leadId: '', note: '', followUpDate: '', status: 'Pending' });
  const [saving, setSaving] = useState(false);

  const fetchMissed = async () => {
    setLoading(true);
    try {
      const res = await api.get('/followups/missed');
      setMissed(res.data.data.followUps);
    } catch { toast.error('Failed to load follow-ups'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchMissed();
    api.get('/leads', { params: { limit: 100 } }).then(r => setLeads(r.data.data.leads)).catch(() => {});
  }, []);

  const handleMarkComplete = async (id) => {
    try {
      await api.put(`/followups/${id}`, { status: 'Completed' });
      toast.success('Follow-up marked as completed!');
      fetchMissed();
    } catch { toast.error('Failed to update follow-up'); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.leadId || !form.note.trim()) { toast.error('Lead and note are required'); return; }
    setSaving(true);
    try {
      await api.post('/followups', form);
      toast.success('Follow-up added!');
      setShowAddModal(false);
      setForm({ leadId: '', note: '', followUpDate: '', status: 'Pending' });
      fetchMissed();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add follow-up');
    } finally { setSaving(false); }
  };

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Follow-up Tracker</h1>
          <p className="text-dark-500 text-sm">{missed.length} missed follow-ups need attention</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Follow-up
        </button>
      </div>

      {/* Alert Banner */}
      {missed.length > 0 && (
        <div className="glass-card p-4 border border-red-500/30 bg-red-500/5 flex items-center gap-3 animate-slide-up">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">
            <span className="font-bold">{missed.length} follow-ups are overdue.</span> Please contact these leads immediately.
          </p>
        </div>
      )}

      {/* Missed Follow-ups */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-dark-700/50 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <h3 className="text-white font-semibold">Missed & Overdue Follow-ups</h3>
        </div>

        {loading ? (
          <div className="p-4 space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-20 skeleton rounded-xl" />)}
          </div>
        ) : missed.length === 0 ? (
          <EmptyState
            title="All caught up!"
            description="No overdue follow-ups. Great job keeping up with your leads."
          />
        ) : (
          <div className="divide-y divide-dark-700/50">
            {missed.map(fu => {
              const daysOverdue = Math.floor((new Date() - new Date(fu.followUpDate)) / (1000 * 60 * 60 * 24));
              return (
                <div key={fu.id} className="p-4 hover:bg-dark-800/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-white font-semibold text-sm">{fu.lead?.fullName}</span>
                        <LeadBadge category={fu.lead?.category} size="sm" />
                        <span className="text-red-400 text-xs font-medium">{daysOverdue}d overdue</span>
                      </div>
                      <p className="text-dark-300 text-sm mb-2">{fu.note}</p>
                      <div className="flex items-center gap-3 text-xs text-dark-500">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" />
                          Due: {new Date(fu.followUpDate).toLocaleDateString()}
                        </span>
                        <span>{fu.lead?.phone}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleMarkComplete(fu.id)}
                      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium hover:bg-green-500/30 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Follow-up Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="glass-card p-6 w-full max-w-md z-10 animate-slide-up relative">
            <h3 className="text-white font-bold text-lg mb-5">Add Follow-up</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Select Lead *</label>
                <select value={form.leadId} onChange={e => setForm(f => ({ ...f, leadId: e.target.value }))} className="input-field" required>
                  <option value="">Choose a lead...</option>
                  {leads.map(l => <option key={l.id} value={l.id}>{l.fullName} — {l.phone}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Note *</label>
                <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={3} className="input-field resize-none" placeholder="Describe the follow-up action..." required />
              </div>
              <div>
                <label className="label">Follow-up Date</label>
                <input type="date" value={form.followUpDate} onChange={e => setForm(f => ({ ...f, followUpDate: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Missed">Missed</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Follow-up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FollowUps;
