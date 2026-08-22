import { MapPin, Phone, Clock, Navigation, Star } from 'lucide-react';

const PharmacyCard = ({ pharmacy, showMedicineCount = true }) => {
  return (
    <div className="card hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{pharmacy.name}</h3>
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xs text-gray-600 font-medium">{pharmacy.rating}</span>
              <span className="text-xs text-gray-400">({pharmacy.reviews} reviews)</span>
            </div>
          </div>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
          pharmacy.status === 'Open' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {pharmacy.status === 'Open' ? '● Open' : '● Closed'}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-start gap-2 text-sm text-gray-600">
          <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-gray-400" />
          <span>{pharmacy.address}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Phone className="w-4 h-4 shrink-0 text-gray-400" />
          <span>{pharmacy.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4 shrink-0 text-gray-400" />
          <span>{pharmacy.hours}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5" /> {pharmacy.distance}
          </span>
          {showMedicineCount && (
            <span className="text-xs text-primary-700 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-full">
              {pharmacy.medicineCount}+ medicines
            </span>
          )}
        </div>
        <button className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors">
          <Navigation className="w-3.5 h-3.5" /> Directions
        </button>
      </div>
    </div>
  );
};

export default PharmacyCard;
