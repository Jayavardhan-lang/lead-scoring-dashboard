import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Loader2, Trophy, UserSquare2, Star, TrendingUp, Phone, Mail, Edit, Trash2 } from 'lucide-react';
import api from '../services/api';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';

const Agents = () => {
  const { isAdmin } = useAuth();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/agents');
      setAgents(res.data.data.agents);
    } catch { toast.error('Failed to load agents'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAgents(); }, []);

  const openModal = (agent = null) => {
    if (agent) { setForm({ name: agent.name, email: agent.email, phone: agent.phone || '' }); setEditId(agent.id); }
    else { setForm({ name: '', email: '', phone: '' }); setEditId(null); }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) { toast.error('Name and email are required'); return; }
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/agents/${editId}`, form);
        toast.success('Agent updated!');
      } else {
        await api.post('/agents', form);
        toast.success('Agent added!');
      }
      setShowModal(false);
      fetchAgents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save agent');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this agent? Their leads will be unassigned.')) return;
    try {
      await api.delete(`/agents/${id}`);
      toast.success('Agent deleted');
      fetchAgents();
    } catch { toast.error('Failed to delete agent'); }
  };

  const topAgents = [...agents].sort((a, b) => b.convertedLeads - a.convertedLeads).slice(0, 3);

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Agent Management</h1>
          <p className="text-dark-500 text-sm">{agents.length} agents registered</p>
        </div>
        {isAdmin && (
          <button onClick={() => openModal()} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Agent
          </button>
        )}
      </div>

      {/* Leaderboard */}
      {topAgents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topAgents.map((agent, idx) => {
            const medals = ['🥇', '🥈', '🥉'];
            const colors = [
              'from-yellow-500/10 to-yellow-600/5 border-yellow-500/20',
              'from-gray-400/10 to-gray-500/5 border-gray-500/20',
              'from-amber-700/10 to-amber-800/5 border-amber-700/20',
            ];
            return (
              <div key={agent.id} className={`glass-card p-5 bg-gradient-to-br ${colors[idx]} border`}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{medals[idx]}</span>
                  <div>
                    <p className="text-white font-semibold">{agent.name}</p>
                    <p className="text-dark-500 text-xs">{agent.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div><p className="text-white font-bold text-lg">{agent.totalAssignedLeads}</p><p className="text-dark-500 text-xs">Assigned</p></div>
                  <div><p className="text-green-400 font-bold text-lg">{agent.convertedLeads}</p><p className="text-dark-500 text-xs">Converted</p></div>
                  <div><p className="text-red-400 font-bold text-lg">{agent.hotLeads}</p><p className="text-dark-500 text-xs">Hot Leads</p></div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Agents Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-dark-700/50 flex items-center gap-2">
          <UserSquare2 className="w-5 h-5 text-primary-400" />
          <h3 className="text-white font-semibold">All Agents</h3>
        </div>
        {loading ? (
          <div className="p-4"><LoadingSkeleton rows={4} /></div>
        ) : agents.length === 0 ? (
          <EmptyState
            title="No agents yet"
            description="Add your first sales agent to start assigning leads."
            action={isAdmin && <button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> Add Agent</button>}
          />
        ) : (
          <div className="table-container">
            <table className="w-full">
              <thead>
                <tr className="bg-dark-900/60">
                  {['Rank', 'Agent', 'Contact', 'Assigned Leads', 'Converted', 'Hot Leads', 'Conversion Rate', ...(isAdmin ? ['Actions'] : [])].map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agents.map((agent, idx) => {
                  const convRate = agent.totalAssignedLeads > 0
                    ? ((agent.convertedLeads / agent.totalAssignedLeads) * 100).toFixed(0)
                    : 0;
                  return (
                    <tr key={agent.id} className="table-row">
                      <td className="table-cell">
                        <span className="text-dark-400 font-bold">#{idx + 1}</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-bold">{agent.name[0]}</span>
                          </div>
                          <div>
                            <p className="text-white font-semibold text-sm">{agent.name}</p>
                            <p className="text-dark-500 text-xs">{new Date(agent.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="flex flex-col gap-0.5">
                          <span className="flex items-center gap-1 text-xs text-dark-300"><Mail className="w-3 h-3" />{agent.email}</span>
                          {agent.phone && <span className="flex items-center gap-1 text-xs text-dark-500"><Phone className="w-3 h-3" />{agent.phone}</span>}
                        </div>
                      </td>
                      <td className="table-cell font-semibold text-white">{agent.totalAssignedLeads}</td>
                      <td className="table-cell"><span className="text-green-400 font-semibold">{agent.convertedLeads}</span></td>
                      <td className="table-cell"><span className="text-red-400 font-semibold">{agent.hotLeads}</span></td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-green-500" style={{ width: `${convRate}%` }} />
                          </div>
                          <span className="text-xs text-green-400 font-semibold">{convRate}%</span>
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="table-cell">
                          <div className="flex gap-1">
                            <button onClick={() => openModal(agent)} className="p-1.5 hover:bg-dark-700 rounded-lg text-dark-400 hover:text-primary-400 transition-colors">
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDelete(agent.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-dark-400 hover:text-red-400 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Agent Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="glass-card p-6 w-full max-w-md relative z-10 animate-slide-up">
            <h3 className="text-white font-bold text-lg mb-5">{editId ? 'Edit Agent' : 'Add New Agent'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Full Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" placeholder="Priya Sharma" required />
              </div>
              <div>
                <label className="label">Email *</label>
                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input-field" placeholder="priya@company.com" required />
              </div>
              <div>
                <label className="label">Phone</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field" placeholder="9876543210" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editId ? 'Update Agent' : 'Add Agent'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Agents;
