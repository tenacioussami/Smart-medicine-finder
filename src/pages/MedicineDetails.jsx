import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Pill, MapPin, AlertTriangle, Info, Activity, Shield, ShoppingCart, Package, TrendingDown, Star } from 'lucide-react';
import { getMedicineById } from '../data/medicines';
import { pharmacies } from '../data/pharmacies';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import AvailabilityBadge from '../components/common/AvailabilityBadge';

const tabs = ['Uses', 'Dosage', 'Side Effects', 'Precautions', 'Generic Info'];

const MedicineDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const medicine = getMedicineById(id);
  const { toggle, isFavorite } = useFavorites();
  const { addItem } = useCart();
  const { isConsumer, user } = useAuth();
  const [activeTab, setActiveTab] = useState('Uses');
  const [addedKey, setAddedKey] = useState(null);

  if (!medicine) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-800 mb-2">Medicine Not Found</h2>
      <Link to="/search" className="btn-primary inline-flex mt-4">Back to Search</Link>
    </div>
  );

  const fav = isFavorite(medicine.id);

  // Enrich listings with pharmacy info
  const enrichedListings = medicine.listings?.map(l => ({
    ...l,
    pharmacy: pharmacies.find(p => p.id === l.pharmacyId),
  })).filter(l => l.pharmacy?.verificationStatus === 'Verified') || [];

  const sortedListings = [...enrichedListings].sort((a, b) => a.price - b.price);
  const cheapest = sortedListings[0];

  const handleAddToCart = (listing) => {
    addItem(medicine, listing, listing.pharmacy.name);
    setAddedKey(`${medicine.id}-${listing.pharmacyId}`);
    setTimeout(() => setAddedKey(null), 2000);
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'Uses':
        return <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl"><Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" /><p className="text-sm text-blue-800">{medicine.uses}</p></div>;
      case 'Dosage':
        return <div className="flex items-start gap-3 p-4 bg-green-50 rounded-xl"><Activity className="w-5 h-5 text-green-600 shrink-0 mt-0.5" /><div><p className="text-sm text-green-800">{medicine.dosage}</p><p className="text-xs text-green-600 mt-2 font-medium">Always follow your doctor's instructions.</p></div></div>;
      case 'Side Effects':
        return <div>
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg mb-3"><AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" /><p className="text-xs text-amber-700">Not everyone experiences side effects. Contact your doctor if symptoms are severe.</p></div>
          <ul className="space-y-2">{medicine.sideEffects.map((se, i) => <li key={i} className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-lg"><span className="w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />{se}</li>)}</ul>
        </div>;
      case 'Precautions':
        return <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl"><Shield className="w-5 h-5 text-red-600 shrink-0 mt-0.5" /><p className="text-sm text-red-800">{medicine.precautions}</p></div>;
      case 'Generic Info':
        return <div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[['Generic Name',medicine.genericName],['Brand Name',medicine.brandName],['Category',medicine.category],['Manufacturer',medicine.manufacturer],['Pack Size',medicine.packSize],['Expiry Date',medicine.expiryDate]].map(([l,v]) => (
              <div key={l} className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-0.5">{l}</p><p className="text-sm font-medium text-gray-900">{v}</p></div>
            ))}
          </div>
          <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl">{medicine.genericInfo}</p>
        </div>;
      default: return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Medicine header card */}
        <div className="lg:col-span-1">
          <div className="card sticky top-24">
            <div className="w-full h-40 bg-gradient-to-br from-primary-50 to-teal-50 rounded-xl flex items-center justify-center mb-4 border border-primary-100">
              <Pill className="w-16 h-16 text-primary-400" />
            </div>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h1 className="text-xl font-bold text-gray-900 leading-tight">{medicine.name}</h1>
                <p className="text-sm text-gray-500 mt-0.5">{medicine.genericName}</p>
              </div>
              <button onClick={() => toggle(medicine.id)}
                className={`p-2 rounded-xl border transition-colors shrink-0 ${fav ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200 hover:border-red-200'}`}>
                <Heart className={`w-5 h-5 ${fav ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="bg-primary-50 text-primary-700 border border-primary-100 text-xs font-medium px-2.5 py-1 rounded-full">{medicine.type}</span>
              <span className="bg-gray-50 text-gray-700 border border-gray-200 text-xs font-medium px-2.5 py-1 rounded-full">{medicine.category}</span>
            </div>
            {cheapest && (
              <div className="mt-2 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-0.5">Lowest price</p>
                <p className="text-3xl font-bold text-primary-600">৳{cheapest.price}</p>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><TrendingDown className="w-3 h-3 text-emerald-500" /> at {cheapest.pharmacy?.name}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Tabs */}
          <div className="card">
            <div className="flex gap-1 overflow-x-auto pb-3 mb-4 border-b border-gray-100 -mx-2 px-2">
              {tabs.map(t => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === t ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {t}
                </button>
              ))}
            </div>
            {renderTab()}
          </div>

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800"><strong>Disclaimer:</strong> This is for informational purposes only. Consult a qualified healthcare professional before use.</p>
          </div>

          {/* Compare pharmacies */}
          <div className="card">
            <h2 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-600" /> Compare Pharmacies
            </h2>
            <p className="text-xs text-gray-500 mb-4">Prices from verified pharmacies — choose where to buy</p>

            {sortedListings.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Package className="w-10 h-10 mx-auto mb-2" />
                <p className="text-sm">Not available at any verified pharmacy</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                      <th className="pb-2 font-medium">Pharmacy</th>
                      <th className="pb-2 font-medium">Price</th>
                      <th className="pb-2 font-medium">Stock</th>
                      <th className="pb-2 font-medium">Rating</th>
                      <th className="pb-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedListings.map((listing, i) => {
                      const key = `${medicine.id}-${listing.pharmacyId}`;
                      const isBest = i === 0 && listing.availability !== 'Out of Stock';
                      return (
                        <tr key={listing.pharmacyId} className={`border-b border-gray-50 last:border-0 ${isBest ? 'bg-emerald-50/50' : 'hover:bg-gray-50'} transition-colors`}>
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">{listing.pharmacy.name}</p>
                              {isBest && <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-medium">Best</span>}
                            </div>
                            <p className="text-xs text-gray-400">{listing.pharmacy.distance}</p>
                          </td>
                          <td className="py-3 pr-3 font-bold text-gray-900">৳{listing.price}</td>
                          <td className="py-3 pr-3">
                            <AvailabilityBadge availability={listing.availability} />
                          </td>
                          <td className="py-3 pr-3">
                            {listing.pharmacy.rating > 0 && (
                              <span className="flex items-center gap-1 text-xs text-gray-600">
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />{listing.pharmacy.rating}
                              </span>
                            )}
                          </td>
                          <td className="py-3">
                            {(isConsumer || !user) && listing.availability !== 'Out of Stock' && (
                              <button onClick={() => handleAddToCart(listing)}
                                className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${addedKey === key ? 'bg-emerald-600 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white'}`}>
                                <ShoppingCart className="w-3 h-3" />
                                {addedKey === key ? 'Added!' : 'Add to Cart'}
                              </button>
                            )}
                            {listing.availability === 'Out of Stock' && (
                              <span className="text-xs text-gray-400">Unavailable</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicineDetails;
