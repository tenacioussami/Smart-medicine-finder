import { Search, Heart, Package, ShoppingBag } from 'lucide-react';
const icons = { search: Search, heart: Heart, package: Package, 'shopping-bag': ShoppingBag };
const EmptyState = ({ icon = 'search', title = 'Nothing found', description = '', action = null }) => {
  const Icon = icons[icon] || Search;
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4"><Icon className="w-8 h-8 text-gray-400" /></div>
      <h3 className="text-lg font-semibold text-gray-700 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 max-w-sm mb-4">{description}</p>}
      {action && action}
    </div>
  );
};
export default EmptyState;
