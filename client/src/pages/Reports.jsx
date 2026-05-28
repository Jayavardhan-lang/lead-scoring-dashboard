import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, FileBarChart, Printer } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CSVLink } from 'react-csv';
import api from '../services/api';
import { formatBudget } from '../utils/scoreUtils';
import { toast } from 'react-toastify';

const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e', '#64748b'];

const Reports = () => {
  const [data, setData] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, leadsRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/leads', { params: { limit: 200 } }),
        ]);
        setData(dashRes.data.data);
        setLeads(leadsRes.data.data.leads);
      } catch { toast.error('Failed to load report data'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Lead Scoring Report', 14, 20);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 14, 28);

    const stats = data?.stats || {};
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Summary Statistics', 14, 42);
    autoTable(doc, {
      startY: 46,
      head: [['Metric', 'Count']],
      body: [
        ['Total Leads', stats.totalLeads],
        ['Hot Leads', stats.hotLeads],
        ['Warm Leads', stats.warmLeads],
        ['Cold Leads', stats.coldLeads],
        ['Converted Leads', stats.convertedLeads],
        ['Total Agents', stats.totalAgents],
      ],
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 10 },
      columnStyles: { 1: { halign: 'center', fontStyle: 'bold' } },
    });

    doc.text('Lead Details', 14, doc.lastAutoTable.finalY + 12);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 16,
      head: [['Name', 'Phone', 'Budget', 'Category', 'Status', 'Score', 'Agent']],
      body: leads.map(l => [l.fullName, l.phone, formatBudget(l.budget), l.category, l.status, l.score, l.agent?.name || '—']),
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    doc.save(`LeadScore-Report-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF Report downloaded!');
  };

  const stats = data?.stats || {};
  const pieData = [
    { name: 'Hot', value: stats.hotLeads || 0 },
    { name: 'Warm', value: stats.warmLeads || 0 },
    { name: 'Cold', value: stats.coldLeads || 0 },
  ];

  const statusData = ['New', 'Contacted', 'Follow Up', 'Converted', 'Closed'].map(s => ({
    name: s,
    count: leads.filter(l => l.status === s).length,
  }));

  const csvData = leads.map(l => ({
    Name: l.fullName, Phone: l.phone, Email: l.email,
    'Budget (₹)': l.budget, Property: l.interestedProperty,
    Category: l.category, Status: l.status, Score: l.score,
    Urgency: l.urgency, Agent: l.agent?.name, Notes: l.notes,
    'Created At': new Date(l.createdAt).toLocaleDateString(),
  }));

  return (
    <div className="page-container">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Reports & Analytics</h1>
          <p className="text-dark-500 text-sm">Comprehensive lead performance reports</p>
        </div>
        <div className="flex gap-2">
          <CSVLink data={csvData} filename={`leads-${new Date().toISOString().split('T')[0]}.csv`} className="btn-secondary">
            <Download className="w-4 h-4" /> Export CSV
          </CSVLink>
          <button onClick={generatePDF} className="btn-primary">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total', value: stats.totalLeads, color: 'text-white' },
          { label: 'Hot 🔥', value: stats.hotLeads, color: 'text-red-400' },
          { label: 'Warm ☀️', value: stats.warmLeads, color: 'text-amber-400' },
          { label: 'Cold ❄️', value: stats.coldLeads, color: 'text-blue-400' },
          { label: 'Converted', value: stats.convertedLeads, color: 'text-green-400' },
          { label: 'Agents', value: stats.totalAgents, color: 'text-purple-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <p className={`text-2xl font-black ${color}`}>{loading ? '—' : value}</p>
            <p className="text-dark-500 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-4">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={['#ef4444', '#f59e0b', '#3b82f6'][i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-4">Leads by Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Leads" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-4">Monthly Trends</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.monthlyLeads || []} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="leads" fill="#3b82f6" radius={[4, 4, 0, 0]} name="New Leads" />
              <Bar dataKey="conversions" fill="#22c55e" radius={[4, 4, 0, 0]} name="Conversions" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-4">Top Leads by Score</h3>
          <div className="space-y-3">
            {[...leads].sort((a, b) => b.score - a.score).slice(0, 5).map((lead, i) => (
              <div key={lead.id} className="flex items-center gap-3">
                <span className="text-dark-500 text-xs w-5">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{lead.fullName}</p>
                </div>
                <div className="w-24 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{
                    width: `${lead.score / 135 * 100}%`,
                    background: lead.category === 'Hot' ? '#ef4444' : lead.category === 'Warm' ? '#f59e0b' : '#3b82f6',
                  }} />
                </div>
                <span className="text-white font-bold text-xs w-8 text-right">{lead.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
