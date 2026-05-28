import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend,
} from 'recharts';
import {
  Users, Flame, Thermometer, Snowflake, CheckCircle2,
  UserSquare2, Plus, TrendingUp, ArrowRight, Clock,
} from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import LeadBadge from '../components/LeadBadge';
import { formatBudget, getStatusColor } from '../utils/scoreUtils';
import { toast } from 'react-toastify';

const CATEGORY_COLORS = { Hot: '#ef4444', Warm: '#f59e0b', Cold: '#3b82f6' };
const CHART_COLORS = ['#ef4444', '#f59e0b', '#3b82f6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card p-3 text-xs">
        <p className="text-dark-300 font-semibold mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setData(res.data.data);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const stats = data?.stats || {};
  const pieData = [
    { name: 'Hot', value: stats.hotLeads || 0 },
    { name: 'Warm', value: stats.warmLeads || 0 },
    { name: 'Cold', value: stats.coldLeads || 0 },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Analytics Overview</h1>
          <p className="text-dark-500 text-sm mt-0.5">Real-time lead scoring & performance metrics</p>
        </div>
        <Link to="/leads/add" className="btn-primary">
          <Plus className="w-4 h-4" /> Add Lead
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Leads" value={stats.totalLeads} icon={Users} color="blue" loading={loading} />
        <StatCard title="Hot Leads" value={stats.hotLeads} icon={Flame} color="red" loading={loading} />
        <StatCard title="Warm Leads" value={stats.warmLeads} icon={Thermometer} color="amber" loading={loading} />
        <StatCard title="Cold Leads" value={stats.coldLeads} icon={Snowflake} color="cyan" loading={loading} />
        <StatCard title="Converted" value={stats.convertedLeads} icon={CheckCircle2} color="green" loading={loading} />
        <StatCard title="Agents" value={stats.totalAgents} icon={UserSquare2} color="purple" loading={loading} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Lead Categories</h3>
            <span className="text-dark-500 text-xs">{stats.totalLeads || 0} total</span>
          </div>
          {loading ? (
            <div className="h-48 skeleton rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx]} opacity={0.9} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="flex justify-center gap-4 mt-2">
            {pieData.map((p, i) => (
              <div key={p.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: CHART_COLORS[i] }} />
                <span className="text-dark-400 text-xs">{p.name} ({p.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Monthly Leads</h3>
            <span className="text-dark-500 text-xs">Last 6 months</span>
          </div>
          {loading ? (
            <div className="h-48 skeleton rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.monthlyLeads || []} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="leads" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.85} name="Leads" />
                <Bar dataKey="conversions" fill="#22c55e" radius={[4, 4, 0, 0]} opacity={0.85} name="Conversions" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Line Chart */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Conversion Trend</h3>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-400" /><span className="text-xs text-dark-400">Leads</span></div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-400" /><span className="text-xs text-dark-400">Conversions</span></div>
          </div>
        </div>
        {loading ? (
          <div className="h-48 skeleton rounded-xl" />
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={data?.monthlyLeads || []} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} name="Leads" />
              <Line type="monotone" dataKey="conversions" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 3 }} name="Conversions" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Recent Leads */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Recent Leads</h3>
          <Link to="/leads" className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1 transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-12 skeleton rounded-lg" />)}
          </div>
        ) : (
          <div className="table-container">
            <table className="w-full">
              <thead>
                <tr>
                  {['Name', 'Phone', 'Budget', 'Category', 'Status', 'Score'].map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.recentLeads || []).map(lead => (
                  <tr key={lead.id} className="table-row">
                    <td className="table-cell font-medium text-white">{lead.fullName}</td>
                    <td className="table-cell">{lead.phone}</td>
                    <td className="table-cell">{formatBudget(lead.budget)}</td>
                    <td className="table-cell"><LeadBadge category={lead.category} /></td>
                    <td className="table-cell">
                      <span className={`status-badge ${getStatusColor(lead.status)}`}>{lead.status}</span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(lead.score, 100)}%`,
                              background: lead.category === 'Hot' ? '#ef4444' : lead.category === 'Warm' ? '#f59e0b' : '#3b82f6'
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-white">{lead.score}</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data?.recentLeads?.length && (
                  <tr><td colSpan={6} className="table-cell text-center text-dark-500 py-8">No leads yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
