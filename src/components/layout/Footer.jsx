import { Link } from 'react-router-dom';
import { Pill, Phone, Mail, MapPin, Heart } from 'lucide-react';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-400 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-teal-400 rounded-lg flex items-center justify-center">
              <Pill className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm">Smart Medicine Finder</span>
            </div>
          </div>
          <p className="text-sm leading-relaxed">
            A trusted platform to find medicines and nearby pharmacies in Bangladesh quickly and reliably.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {[['/', 'Home'], ['/search', 'Find Medicines'], ['/pharmacies', 'Pharmacies'], ['/favorites', 'Favorites']].map(([to, label]) => (
              <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Categories</h4>
          <ul className="space-y-2 text-sm">
            {['Pain Relief', 'Allergy', 'Gastric', 'Diabetes', 'Cardiovascular', 'Vitamins'].map((c) => (
              <li key={c}><Link to={`/search?q=${c}`} className="hover:text-white transition-colors">{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5" /><span>Dhaka, Bangladesh</span></li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0" /><span>+880 1711-000000</span></li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 shrink-0" /><span>info@medicinefinder.com</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p>© 2025 Smart Medicine Finder. All rights reserved.</p>
        <p className="flex items-center gap-1">Made with <Heart className="w-3 h-3 text-red-400" /> for healthcare in Bangladesh</p>
      </div>
    </div>
    <div className="bg-amber-50 border-t border-amber-100 px-4 py-2">
      <p className="text-amber-800 text-xs text-center">
        ⚕️ <strong>Medical Disclaimer:</strong> Information on this site is for informational purposes only. Always consult a qualified healthcare professional before using any medication.
      </p>
    </div>
  </footer>
);

export default Footer;
