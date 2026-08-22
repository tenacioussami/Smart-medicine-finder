import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Store, User, Mail, Phone, MapPin, FileText,
  Lock, Eye, EyeOff, AlertCircle, CheckCircle,
} from 'lucide-react';
import { usePharmacyRequests } from '../../context/PharmacyRequestsContext';

const PharmacyRegister = () => {
  const { submitRequest } = usePharmacyRequests();

  const [form, setForm] = useState({
    ownerName: '', pharmacyName: '', email: '', phone: '',
    address: '', licenseNo: '', description: '',
    password: '', confirmPassword: '',
  });
  const [showPw, setShowPw]   = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null); // holds the request on success

  const set = (f, v) => {
    setForm(p => ({ ...p, [f]: v }));
    setErrors(p => ({ ...p, [f]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.ownerName.trim())    e.ownerName    = 'Owner name is required';
    if (!form.pharmacyName.trim()) e.pharmacyName = 'Pharmacy name is required';
    if (!form.email)               e.email        = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.phone)               e.phone        = 'Phone number is required';
    if (!form.address.trim())      e.address      = 'Address is required';
    if (!form.licenseNo.trim())    e.licenseNo    = 'License number is required';
    if (!form.password)            e.password     = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);

    const result = await submitRequest(form);
    if (!result.success) {
      setErrors({ email: result.error });
      setLoading(false);
      return;
    }

    setSubmitted(result.request);
    setLoading(false);
  };

  // ── Success screen ─────────────────────────────────────────────────────────
  if (submitted) return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-primary-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-9 h-9 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
        <p className="text-gray-600 text-sm mb-4">
          <span className="font-semibold text-gray-800">{submitted.pharmacyName}</span> has been submitted for admin review.
          You'll be able to log in and use your pharmacy dashboard once the admin verifies your application.
        </p>
        <div className="bg-gray-50 rounded-xl p-4 text-left mb-6 text-sm space-y-1">
          <p><span className="text-gray-500">Owner:</span> <span className="font-medium">{submitted.ownerName}</span></p>
          <p><span className="text-gray-500">Email:</span> <span className="font-medium">{submitted.email}</span></p>
          <p><span className="text-gray-500">License:</span> <span className="font-mono font-medium">{submitted.licenseNo}</span></p>
          <p><span className="text-gray-500">Status:</span> <span className="text-amber-600 font-semibold">Pending Verification</span></p>
        </div>
        <Link to="/login"
          className="block w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl transition-colors text-center">
          Go to Login
        </Link>
        <Link to="/" className="mt-3 block text-sm text-gray-500 hover:text-gray-700">Back to Home</Link>
      </div>
    </div>
  );

  // ── Registration form ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-primary-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-teal-600 to-primary-500 rounded-2xl flex items-center justify-center shadow-lg mx-auto">
              <Store className="w-7 h-7 text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Register Your Pharmacy</h1>
          <p className="text-gray-500 mt-1 text-sm">Submit details for admin verification</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4" noValidate>

          {/* Info banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
            <span className="text-base leading-none mt-0.5">ℹ️</span>
            <span>After you submit, an admin will review your application. Only verified pharmacies can list and sell medicines.</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Owner Name */}
            <div>
              <label htmlFor="pr-ownerName" className="block text-sm font-medium text-gray-700 mb-1">
                Owner's Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-ownerName" type="text" autoComplete="name"
                  value={form.ownerName} onChange={e => set('ownerName', e.target.value)}
                  placeholder="Your full name"
                  className={`input-field pl-10 text-sm ${errors.ownerName ? 'border-red-400' : ''}`} />
              </div>
              {errors.ownerName && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.ownerName}</p>}
            </div>

            {/* Pharmacy Name */}
            <div>
              <label htmlFor="pr-pharmacyName" className="block text-sm font-medium text-gray-700 mb-1">
                Pharmacy Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-pharmacyName" type="text"
                  value={form.pharmacyName} onChange={e => set('pharmacyName', e.target.value)}
                  placeholder="e.g. ABC Pharmacy"
                  className={`input-field pl-10 text-sm ${errors.pharmacyName ? 'border-red-400' : ''}`} />
              </div>
              {errors.pharmacyName && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.pharmacyName}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="pr-email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-email" type="email" autoComplete="email"
                  value={form.email} onChange={e => set('email', e.target.value)}
                  placeholder="pharmacy@example.com"
                  className={`input-field pl-10 text-sm ${errors.email ? 'border-red-400' : ''}`} />
              </div>
              {errors.email && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="pr-phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-phone" type="tel" autoComplete="tel"
                  value={form.phone} onChange={e => set('phone', e.target.value)}
                  placeholder="+880 1711-XXXXXX"
                  className={`input-field pl-10 text-sm ${errors.phone ? 'border-red-400' : ''}`} />
              </div>
              {errors.phone && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.phone}</p>}
            </div>

            {/* License No */}
            <div className="sm:col-span-2">
              <label htmlFor="pr-licenseNo" className="block text-sm font-medium text-gray-700 mb-1">
                Pharmacy License No. <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-licenseNo" type="text"
                  value={form.licenseNo} onChange={e => set('licenseNo', e.target.value)}
                  placeholder="e.g. DDA-2024-0001"
                  className={`input-field pl-10 text-sm ${errors.licenseNo ? 'border-red-400' : ''}`} />
              </div>
              {errors.licenseNo && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.licenseNo}</p>}
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label htmlFor="pr-address" className="block text-sm font-medium text-gray-700 mb-1">
                Pharmacy Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                <textarea id="pr-address" rows={2}
                  value={form.address} onChange={e => set('address', e.target.value)}
                  placeholder="Full address of the pharmacy..."
                  className={`input-field pl-10 text-sm resize-none ${errors.address ? 'border-red-400' : ''}`} />
              </div>
              {errors.address && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.address}</p>}
            </div>

            {/* Description (optional) */}
            <div className="sm:col-span-2">
              <label htmlFor="pr-description" className="block text-sm font-medium text-gray-700 mb-1">
                Short Description <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea id="pr-description" rows={2}
                value={form.description} onChange={e => set('description', e.target.value)}
                placeholder="Brief description of your pharmacy..."
                className="input-field text-sm resize-none" />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="pr-password" className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-password" type={showPw ? 'text' : 'password'} autoComplete="new-password"
                  value={form.password} onChange={e => set('password', e.target.value)}
                  placeholder="Min 6 characters"
                  className={`input-field pl-10 pr-10 text-sm ${errors.password ? 'border-red-400' : ''}`} />
                <button type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="pr-confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input id="pr-confirmPassword" type={showCPw ? 'text' : 'password'} autoComplete="new-password"
                  value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}
                  placeholder="Repeat password"
                  className={`input-field pl-10 pr-10 text-sm ${errors.confirmPassword ? 'border-red-400' : ''}`} />
                <button type="button" onClick={() => setShowCPw(v => !v)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showCPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.confirmPassword}</p>}
            </div>

          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-xl transition-colors">
            {loading ? 'Submitting…' : 'Submit Registration'}
          </button>

          <p className="text-center text-sm text-gray-600">
            Already registered?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default PharmacyRegister;
