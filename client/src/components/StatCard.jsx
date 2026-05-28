const StatCard = ({ title, value, icon: Icon, color = 'blue', change, subtitle, loading }) => {
  const colorMap = {
    blue: { bg: 'from-blue-500/10 to-blue-600/5', icon: 'bg-blue-500/20 text-blue-400', border: 'border-blue-500/20', text: 'text-blue-400' },
    red: { bg: 'from-red-500/10 to-red-600/5', icon: 'bg-red-500/20 text-red-400', border: 'border-red-500/20', text: 'text-red-400' },
    amber: { bg: 'from-amber-500/10 to-amber-600/5', icon: 'bg-amber-500/20 text-amber-400', border: 'border-amber-500/20', text: 'text-amber-400' },
    green: { bg: 'from-green-500/10 to-green-600/5', icon: 'bg-green-500/20 text-green-400', border: 'border-green-500/20', text: 'text-green-400' },
    purple: { bg: 'from-purple-500/10 to-purple-600/5', icon: 'bg-purple-500/20 text-purple-400', border: 'border-purple-500/20', text: 'text-purple-400' },
    cyan: { bg: 'from-cyan-500/10 to-cyan-600/5', icon: 'bg-cyan-500/20 text-cyan-400', border: 'border-cyan-500/20', text: 'text-cyan-400' },
  };

  const c = colorMap[color] || colorMap.blue;

  if (loading) {
    return (
      <div className="glass-card p-6 animate-pulse">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="h-3 skeleton w-24 rounded" />
            <div className="h-8 skeleton w-16 rounded" />
            <div className="h-2 skeleton w-20 rounded" />
          </div>
          <div className="w-12 h-12 skeleton rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className={`glass-card-hover p-6 bg-gradient-to-br ${c.bg} border ${c.border} group cursor-default`}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-dark-400 text-xs font-semibold uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold text-white mt-1 group-hover:scale-105 transition-transform duration-200 origin-left">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && <p className="text-dark-500 text-xs">{subtitle}</p>}
          {change !== undefined && (
            <p className={`text-xs font-medium mt-1 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% vs last month
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.icon} group-hover:scale-110 transition-transform duration-200 flex-shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
