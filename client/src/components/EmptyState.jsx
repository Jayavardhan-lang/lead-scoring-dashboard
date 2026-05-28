import { InboxIcon } from 'lucide-react';

const EmptyState = ({ title = 'No data found', description = 'Nothing here yet.', action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
    <div className="w-16 h-16 bg-dark-800 rounded-2xl flex items-center justify-center mb-4 border border-dark-700">
      <InboxIcon className="w-8 h-8 text-dark-500" />
    </div>
    <h3 className="text-dark-200 font-semibold text-lg mb-1">{title}</h3>
    <p className="text-dark-500 text-sm max-w-xs">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
