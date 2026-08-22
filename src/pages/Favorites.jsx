import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { medicines } from '../data/medicines';
import MedicineCard from '../components/medicine/MedicineCard';
import EmptyState from '../components/common/EmptyState';

const Favorites = () => {
  const { favorites } = useFavorites();
  const favMedicines = medicines.filter((m) => favorites.includes(m.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Favorite Medicines</h1>
          <p className="text-sm text-gray-500">{favMedicines.length} saved medicine{favMedicines.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {favMedicines.length === 0 ? (
        <EmptyState
          icon="heart"
          title="No favorites yet"
          description="Save medicines you use frequently by tapping the heart icon on any medicine card."
          action={<Link to="/search" className="btn-primary inline-flex">Browse Medicines</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {favMedicines.map((m) => <MedicineCard key={m.id} medicine={m} />)}
        </div>
      )}
    </div>
  );
};

export default Favorites;
