import { getCategoryColor } from '../utils/scoreUtils';
import { Flame, Thermometer, Snowflake } from 'lucide-react';

const icons = {
  Hot: Flame,
  Warm: Thermometer,
  Cold: Snowflake,
};

const LeadBadge = ({ category, showIcon = true, size = 'md' }) => {
  const colors = getCategoryColor(category);
  const Icon = icons[category];
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-semibold border ${colors.bg} ${colors.text} ${colors.border} ${sizeClass}`}>
      {showIcon && Icon && <Icon className="w-3 h-3" />}
      {category}
    </span>
  );
};

export default LeadBadge;
