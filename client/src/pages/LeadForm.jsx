import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Save, ArrowLeft, Flame, Thermometer, Snowflake, Info } from 'lucide-react';
import api from '../services/api';
import { calculatePreviewScore, formatBudget } from '../utils/scoreUtils';
import LeadBadge from '../components/LeadBadge';

const initialForm = {
  fullName: '', phone: '', email: '', budget: '', interestedProperty: '',
  urgency: 'Low', questionsAsked: 0, siteVisitInterest: false,
  returningCustomer: false, status: 'New', assignedAgentId: '', notes: '',
};

const LeadForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  const preview = calculatePreviewScore(form);

  useEffect(() => {
    api.get('/agents').then(r => setAgents(r.data.data.agents)).catch(() => {});
  }, []);

  useEffect(() => {
    if (isEdit) {
      api.get(`/leads/${id}`)
        .then(r => {
          const lead = r.data.data.lead;
          setForm({
            fullName: lead.fullName || '',
            phone: lead.phone || '',
            email: lead.email || '',
            budget: lead.budget || '',
            interestedProperty: lead.interestedProperty || '',
            urgency: lead.urgency || 'Low',
            questionsAsked: lead.questionsAsked || 0,
            siteVisitInterest: lead.siteVisitInterest || false,
            returningCustomer: lead.returningCustomer || false,
            status: lead.status || 'New',
            assignedAgentId: lead.assignedAgentId || '',
            notes: lead.notes || '',
          });
        })
        .catch(() => { toast.error('Failed to load lead'); navigate('/leads'); })
        .finally(() => setFetching(false));
    }
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim()) {
      toast.error('Name and phone are required');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        budget: form.budget ? parseFloat(form.budget) : null,
        questionsAsked: parseInt(form.questionsAsked) || 0,
        assignedAgentId: form.assignedAgentId || null,
      };
      if (isEdit) {
        await api.put(`/leads/${id}`, payload);
        toast.success('Lead updated successfully!');
      } else {
        const res = await api.post('/leads', payload);
        const cat = res.data.data.lead.category;
        const score = res.data.data.lead.score;
        if (cat === 'Hot') toast.success(`🔥 Hot Lead detected! Score: ${score}`);
        else if (cat === 'Warm') toast.success(`☀️ Warm Lead added! Score: ${score}`);
        else toast.success(`Lead added! Score: ${score}`);
      }
      navigate('/leads');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save lead';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="page-container">
        <div className="glass-card p-8 animate-pulse space-y-4">
          {[1,2,3,4,5].map(i => <div key={i} className="h-10 skeleton rounded-lg" />)}
        </div>
      </div>
    );
  }

  const CategoryIcon = preview.category === 'Hot' ? Flame : preview.category === 'Warm' ? Thermometer : Snowflake;
  const categoryColor = preview.category === 'Hot' ? 'text-red-400 bg-red-500/10 border-red-500/30' :
                        preview.category === 'Warm' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
                        'text-blue-400 bg-blue-500/10 border-blue-500/30';

  return (
    <div className="page-container max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-dark-400 hover:text-white">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="section-title">{isEdit ? 'Edit Lead' : 'Add New Lead'}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider border-b border-dark-700/50 pb-3">Basic Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input name="fullName" value={form.fullName} onChange={handleChange} className="input-field" placeholder="Arjun Reddy" required />
              </div>
              <div>
                <label className="label">Phone *</label>
                <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="9876543210" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" placeholder="arjun@email.com" />
              </div>
              <div>
                <label className="label">Interested Property</label>
                <input name="interestedProperty" value={form.interestedProperty} onChange={handleChange} className="input-field" placeholder="Villa Plot - Sector 12" />
              </div>
            </div>
          </div>

          {/* Scoring Factors */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider border-b border-dark-700/50 pb-3">Scoring Factors</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Budget (₹)</label>
                <input name="budget" type="number" value={form.budget} onChange={handleChange} className="input-field" placeholder="5000000" min="0" />
                {form.budget && <p className="text-xs text-dark-500 mt-1">{formatBudget(form.budget)}</p>}
              </div>
              <div>
                <label className="label">Urgency</label>
                <select name="urgency" value={form.urgency} onChange={handleChange} className="input-field">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium (+15 pts)</option>
                  <option value="High">High (+25 pts)</option>
                </select>
              </div>
              <div>
                <label className="label">Questions Asked</label>
                <input name="questionsAsked" type="number" value={form.questionsAsked} onChange={handleChange} className="input-field" min="0" placeholder="0" />
                {form.questionsAsked > 5 && <p className="text-xs text-purple-400 mt-1">+20 pts for asking more than 5 questions</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" name="siteVisitInterest" checked={form.siteVisitInterest} onChange={handleChange} className="sr-only" />
                  <div className={`w-10 h-5 rounded-full transition-colors ${form.siteVisitInterest ? 'bg-primary-600' : 'bg-dark-700'} border border-dark-600`}>
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform mt-0.5 ml-0.5 ${form.siteVisitInterest ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <span className="text-dark-300 text-sm group-hover:text-white transition-colors">Site Visit Interest <span className="text-blue-400 text-xs">+25 pts</span></span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input type="checkbox" name="returningCustomer" checked={form.returningCustomer} onChange={handleChange} className="sr-only" />
                  <div className={`w-10 h-5 rounded-full transition-colors ${form.returningCustomer ? 'bg-primary-600' : 'bg-dark-700'} border border-dark-600`}>
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform mt-0.5 ml-0.5 ${form.returningCustomer ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <span className="text-dark-300 text-sm group-hover:text-white transition-colors">Returning Customer <span className="text-pink-400 text-xs">+15 pts</span></span>
              </label>
            </div>
          </div>

          {/* Assignment & Status */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider border-b border-dark-700/50 pb-3">Assignment & Status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Assign Agent</label>
                <select name="assignedAgentId" value={form.assignedAgentId} onChange={handleChange} className="input-field">
                  <option value="">Unassigned</option>
                  {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Lead Status</label>
                <select name="status" value={form.status} onChange={handleChange} className="input-field">
                  {['New', 'Contacted', 'Follow Up', 'Converted', 'Closed'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} className="input-field resize-none" placeholder="Add any notes about this lead..." />
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-3">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> {isEdit ? 'Save Changes' : 'Add Lead'}</>}
            </button>
          </div>
        </form>

        {/* Score Preview Panel */}
        <div className="space-y-4">
          <div className={`glass-card p-5 border ${categoryColor.includes('red') ? 'border-red-500/20' : categoryColor.includes('amber') ? 'border-amber-500/20' : 'border-blue-500/20'}`}>
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-4 h-4 text-dark-400" />
              <h3 className="text-white font-semibold text-sm">Live Score Preview</h3>
            </div>

            <div className={`rounded-xl p-4 text-center mb-4 border ${categoryColor}`}>
              <CategoryIcon className="w-8 h-8 mx-auto mb-2" />
              <div className="text-4xl font-black text-white">{preview.score}</div>
              <div className="text-sm mt-1"><LeadBadge category={preview.category} /></div>
            </div>

            {/* Score bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-dark-400 mb-1"><span>0</span><span>Max: 135</span></div>
              <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(preview.score, 135) / 135 * 100}%`,
                    background: preview.category === 'Hot' ? '#ef4444' : preview.category === 'Warm' ? '#f59e0b' : '#3b82f6',
                  }}
                />
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-2">
              <p className="text-dark-500 text-xs font-semibold uppercase tracking-wider">Score Breakdown</p>
              {preview.breakdown.length === 0 ? (
                <p className="text-dark-600 text-xs">No scoring factors yet...</p>
              ) : (
                preview.breakdown.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-dark-300">{item.label}</span>
                    <span className={`font-bold ${item.color}`}>+{item.pts}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Scoring guide */}
          <div className="glass-card p-4 text-xs space-y-2">
            <p className="text-dark-400 font-semibold uppercase tracking-wider mb-3">Scoring Rules</p>
            {[
              ['Budget > 1 Crore', '+50', 'text-emerald-400'],
              ['Budget > 50 Lakhs', '+30', 'text-emerald-400'],
              ['High Urgency', '+25', 'text-orange-400'],
              ['Site Visit Interest', '+25', 'text-blue-400'],
              ['Medium Urgency', '+15', 'text-yellow-400'],
              ['Questions > 5', '+20', 'text-purple-400'],
              ['Returning Customer', '+15', 'text-pink-400'],
            ].map(([label, pts, color]) => (
              <div key={label} className="flex justify-between">
                <span className="text-dark-400">{label}</span>
                <span className={`font-bold ${color}`}>{pts}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-dark-700/50 space-y-1">
              <div className="flex justify-between"><span className="text-red-400">🔥 Hot Lead</span><span className="text-dark-400">Score ≥ 80</span></div>
              <div className="flex justify-between"><span className="text-amber-400">☀️ Warm Lead</span><span className="text-dark-400">Score ≥ 50</span></div>
              <div className="flex justify-between"><span className="text-blue-400">❄️ Cold Lead</span><span className="text-dark-400">Score &lt; 50</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadForm;
