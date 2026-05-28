import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Plus, Search, Filter, Download, Trash2, Edit, Eye,
  ChevronLeft, ChevronRight, SlidersHorizontal, RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import LeadBadge from '../components/LeadBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import { formatBudget, getStatusColor } from '../utils/scoreUtils';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['New', 'Contacted', 'Follow Up', 'Converted', 'Closed'];
const CATEGORIES = ['Hot', 'Warm', 'Cold'];
const URGENCIES = ['Low', 'Medium', 'High'];

const Leads = () => {
  const { isAdmin } = useAuth();
  const [leads, setLeads] = useState([]);
  const [agents, setAgents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', status: '', agentId: '', sortBy: 'createdAt', sortOrder: 'DESC' });
  const [showFilters, setShowFilters] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchLeads = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await api.get('/leads', { params });
      setLeads(res.data.data.leads);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchLeads(1); }, [fetchLeads]);

  useEffect(() => {
    api.get('/agents').then(r => setAgents(r.data.data.agents)).catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead? This action cannot be undone.')) return;
    setDeleting(id);
    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead deleted');
      fetchLeads(pagination.page);
    } catch {
      toast.error('Failed to delete lead');
    } finally {
      setDeleting(null);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Lead Report - LeadScore CRM', 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 22);
    autoTable(doc, {
      startY: 28,
      head: [['Name', 'Phone', 'Budget', 'Category', 'Status', 'Score', 'Agent']],
      body: leads.map(l => [l.fullName, l.phone, formatBudget(l.budget), l.category, l.status, l.score, l.agent?.name || '—']),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] },
    });
    doc.save('leads-report.pdf');
    toast.success('PDF downloaded!');
  };

  const csvData = leads.map(l => ({
    Name: l.fullName, Phone: l.phone, Email: l.email || '',
    Budget: l.budget, Category: l.category, Status: l.status,
    Score: l.score, Agent: l.agent?.name || '', Notes: l.notes || '',
    CreatedAt: new Date(l.createdAt).toLocaleDateString(),
  }));

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Lead Management</h1>
          <p className="text-dark-500 text-sm">{pagination.total} total leads</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <CSVLink data={csvData} filename="leads.csv" className="btn-secondary">
            <Download className="w-4 h-4" /> CSV
          </CSVLink>
          <button onClick={exportPDF} className="btn-secondary">
            <Download className="w-4 h-4" /> PDF
          </button>
          {isAdmin && (
            <Link to="/leads/add" className="btn-primary">
              <Plus className="w-4 h-4" /> Add Lead
            </Link>
          )}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="glass-card p-4 space-y-4">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Search name, phone, email..."
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
              className="input-field pl-9"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary ${showFilters ? 'border-primary-500 text-primary-400' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <button onClick={() => fetchLeads(1)} className="btn-secondary">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-dark-700/50 animate-slide-up">
            <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))} className="input-field">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} className="input-field">
              <option value="">All Statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filters.agentId} onChange={e => setFilters(f => ({ ...f, agentId: e.target.value }))} className="input-field">
              <option value="">All Agents</option>
              {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <select value={`${filters.sortBy}-${filters.sortOrder}`} onChange={e => {
              const [sortBy, sortOrder] = e.target.value.split('-');
              setFilters(f => ({ ...f, sortBy, sortOrder }));
            }} className="input-field">
              <option value="createdAt-DESC">Newest First</option>
              <option value="createdAt-ASC">Oldest First</option>
              <option value="score-DESC">Highest Score</option>
              <option value="score-ASC">Lowest Score</option>
              <option value="budget-DESC">Highest Budget</option>
              <option value="fullName-ASC">Name A-Z</option>
            </select>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-4"><LoadingSkeleton rows={5} /></div>
        ) : leads.length === 0 ? (
          <EmptyState
            title="No leads found"
            description="Try adjusting your filters or add a new lead."
            action={<Link to="/leads/add" className="btn-primary"><Plus className="w-4 h-4" /> Add Lead</Link>}
          />
        ) : (
          <div className="table-container">
            <table className="w-full">
              <thead>
                <tr className="bg-dark-900/60">
                  {['Name', 'Contact', 'Budget', 'Property', 'Category', 'Status', 'Score', 'Agent', 'Actions'].map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leads.map(lead => (
                  <tr key={lead.id} className="table-row">
                    <td className="table-cell">
                      <div className="font-semibold text-white">{lead.fullName}</div>
                      <div className="text-xs text-dark-500">{new Date(lead.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td className="table-cell">
                      <div>{lead.phone}</div>
                      {lead.email && <div className="text-xs text-dark-500">{lead.email}</div>}
                    </td>
                    <td className="table-cell font-medium">{formatBudget(lead.budget)}</td>
                    <td className="table-cell max-w-32 truncate">{lead.interestedProperty || '—'}</td>
                    <td className="table-cell"><LeadBadge category={lead.category} /></td>
                    <td className="table-cell">
                      <span className={`status-badge ${getStatusColor(lead.status)}`}>{lead.status}</span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(lead.score, 135) / 135 * 100}%`,
                              background: lead.category === 'Hot' ? '#ef4444' : lead.category === 'Warm' ? '#f59e0b' : '#3b82f6',
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-white">{lead.score}</span>
                      </div>
                    </td>
                    <td className="table-cell">{lead.agent?.name || <span className="text-dark-600">Unassigned</span>}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <Link to={`/leads/${lead.id}/edit`} className="p-1.5 hover:bg-dark-700 rounded-lg transition-colors text-dark-400 hover:text-primary-400">
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(lead.id)}
                            disabled={deleting === lead.id}
                            className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors text-dark-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-dark-700/50">
            <span className="text-dark-400 text-xs">
              Showing {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => fetchLeads(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="p-2 rounded-lg bg-dark-800 border border-dark-600 text-dark-400 hover:text-white disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1.5 text-sm text-white font-medium">{pagination.page} / {pagination.totalPages}</span>
              <button
                onClick={() => fetchLeads(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="p-2 rounded-lg bg-dark-800 border border-dark-600 text-dark-400 hover:text-white disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leads;
