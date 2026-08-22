import { Link } from 'react-router-dom';
import { Heart, Pill, ShoppingCart, ArrowRight, TrendingDown } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { pharmacies } from '../../data/pharmacies';
import { getLowestPrice } from '../../data/medicines';
import AvailabilityBadge from '../common/AvailabilityBadge';

const categoryColors = {
  'Pain Relief': 'bg-blue-50 text-blue-700',
  'Gastric': 'bg-green-50 text-green-700',
  'Allergy': 'bg-purple-50 text-purple-700',
  'Antibiotic': 'bg-orange-50 text-orange-700',
  'Diabetes': 'bg-yellow-50 text-yellow-700',
  'Cardiovascular': 'bg-red-50 text-red-700',
  'Vitamins & Supplements': 'bg-teal-50 text-teal-700',
  'Cold & Flu': 'bg-indigo-50 text-indigo-700',
};

const MedicineCard = ({ medicine }) => {
  const { toggle, isFavorite } = useFavorites();
  const { addItem } = useCart();
  const { isConsumer, user } = useAuth();
  const fav = isFavorite(medicine.id);
  const catColor = categoryColors[medicine.category] || 'bg-gray-50 text-gray-700';

  const inStockListings = medicine.listings?.filter(l => l.availability !== 'Out of Stock') || [];
  const cheapestListing = inStockListings.sort((a, b) => a.price - b.price)[0];
  const lowestPrice = cheapestListing?.price ?? null;
  const hasMultiple = inStockListings.length > 1;

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!cheapestListing) return;
    const pharmacy = pharmacies.find(p => p.id === cheapestListing.pharmacyId);
    addItem(medicine, cheapestListing, pharmacy?.name || 'Unknown');
  };

  return (
    <div className="card hover:shadow-md transition-all duration-200 group flex flex-col">
      <div className="relative mb-4">
        <div className="w-full h-28 rounded-xl bg-gradient-to-br from-primary-50 to-teal-50 flex items-center justify-center border border-primary-100">
          <Pill className="w-10 h-10 text-primary-400" />
        </div>
        <button onClick={() => toggle(medicine.id)}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white shadow-sm border border-gray-100 transition-transform hover:scale-110">
          <Heart className={`w-4 h-4 ${fav ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
        </button>
        {hasMultiple && (
          <span className="absolute top-2 left-2 text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
            <TrendingDown className="w-2.5 h-2.5" /> Compare
          </span>
        )}
      </div>

      <div className="flex-1">
        <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full mb-2 ${catColor}`}>{medicine.category}</span>
        <h3 className="font-semibold text-gray-900 leading-snug mb-0.5 group-hover:text-primary-600 transition-colors">{medicine.name}</h3>
        <p className="text-xs text-gray-500 mb-1">{medicine.genericName}</p>
        <p className="text-xs text-gray-400 mb-3">{inStockListings.length} pharmacies available</p>
      </div>

      <div className="pt-3 border-t border-gray-50">
        {lowestPrice ? (
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-xs text-gray-400">From</span>
              <span className="text-lg font-bold text-gray-900 ml-1">৳{lowestPrice}</span>
            </div>
            {hasMultiple && <span className="text-xs text-gray-400">{inStockListings.length} options</span>}
          </div>
        ) : (
          <p className="text-sm text-red-500 font-medium mb-2">Out of Stock</p>
        )}
        <div className="flex gap-2">
          <Link to={`/medicine/${medicine.id}`}
            className="flex-1 text-center text-sm font-medium text-primary-600 hover:text-primary-700 border border-primary-200 hover:bg-primary-50 px-3 py-1.5 rounded-lg transition-colors">
            Details
          </Link>
          {(isConsumer || !user) && lowestPrice && (
            <button onClick={handleAddToCart}
              className="flex items-center gap-1 text-sm font-medium bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg transition-colors">
              <ShoppingCart className="w-3.5 h-3.5" /> Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicineCard;
