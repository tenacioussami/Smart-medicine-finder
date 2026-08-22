import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, Edit3, LogOut, Save, X, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [saved, setSaved] = useState(false);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Not Signed In</h2>
        <p className="text-gray-500 mb-6">Please sign in to view your profile.</p>
        <Link to="/login" className="btn-primary inline-flex">Sign In</Link>
      </div>
    );
  }

  const handleSave = () => {
    updateProfile(form);
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3 rounded-xl mb-4">
          ✓ Profile updated successfully
        </div>
      )}

      {/* Avatar & Role */}
      <div className="card mb-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center text-white text-2xl font-bold shadow-md">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 ${
                user.role === 'Admin' ? 'bg-primary-50 text-primary-700 border border-primary-200' : 'bg-gray-50 text-gray-700 border border-gray-200'
              }`}>
                {user.role === 'Admin' && <Shield className="w-3 h-3" />}
                {user.role}
              </span>
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                {user.status}
              </span>
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className={`p-2 rounded-lg transition-colors ${editing ? 'bg-gray-100 text-gray-600' : 'bg-primary-50 text-primary-600 hover:bg-primary-100'}`}
          >
            {editing ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="card mb-5">
        <h3 className="font-semibold text-gray-900 mb-4">Account Information</h3>
        <div className="space-y-4">
          {editing ? (
            <>
              {[
                { label: 'Full Name', name: 'name', icon: User },
                { label: 'Email', name: 'email', icon: Mail, type: 'email' },
                { label: 'Phone', name: 'phone', icon: Phone, type: 'tel' },
              ].map(({ label, name, icon: Icon, type = 'text' }) => (
                <div key={name}>
                  <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                  <div className="relative">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={type}
                      value={form[name]}
                      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
                <button onClick={() => setEditing(false)} className="btn-secondary flex-1 justify-center">
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              {[
                { icon: User, label: 'Full Name', value: user.name },
                { icon: Mail, label: 'Email', value: user.email },
                { icon: Phone, label: 'Phone', value: user.phone },
                { icon: Calendar, label: 'Member Since', value: user.joinDate },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="text-sm font-medium text-gray-900">{value}</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        {user.role === 'Admin' && (
          <Link to="/admin" className="flex items-center gap-3 card py-4 hover:bg-primary-50 transition-colors border-primary-100">
            <Shield className="w-5 h-5 text-primary-600" />
            <span className="font-medium text-gray-900">Admin Dashboard</span>
          </Link>
        )}
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="flex items-center gap-3 card py-4 w-full text-left hover:bg-red-50 transition-colors border-red-100 text-red-600"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Profile;
