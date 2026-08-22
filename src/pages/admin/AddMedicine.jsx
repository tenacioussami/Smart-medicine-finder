import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, CheckCircle, AlertCircle, Upload } from 'lucide-react';
import { categories } from '../../data/medicines';

const initialForm = {
  name: '', genericName: '', category: '', price: '', availability: 'In Stock', type: 'Tablet',
  manufacturer: '', strength: '', packSize: '', uses: '', dosage: '', sideEffects: '', precautions: '',
};

const AddMedicine = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Medicine name is required';
    if (!form.genericName.trim()) e.genericName = 'Generic name is required';
    if (!form.category) e.category = 'Please select a category';
    if (!form.price || isNaN(form.price) || +form.price < 0) e.price = 'Valid price is required';
    if (!form.uses.trim()) e.uses = 'Uses description is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) return setErrors(errs);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setSuccess(true);
    setForm(initialForm);
    setErrors({});
    setLoading(false);
    setTimeout(() => setSuccess(false), 4000);
  };

  const set = (field, val) => { setForm({ ...form, [field]: val }); if (errors[field]) setErrors({ ...errors, [field]: '' }); };

  const FormGroup = ({ label, required, error, children }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <Link to="/admin/medicines" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Medicine List
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Medicine</h1>

      {success && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-5">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">Medicine saved successfully! (Frontend demo — data not persisted to backend yet)</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormGroup label="Medicine Name" required error={errors.name}>
              <input value={form.name} onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Paracetamol 500mg" className={`input-field ${errors.name ? 'border-red-400' : ''}`} />
            </FormGroup>
            <FormGroup label="Generic Name" required error={errors.genericName}>
              <input value={form.genericName} onChange={(e) => set('genericName', e.target.value)}
                placeholder="e.g. Paracetamol" className={`input-field ${errors.genericName ? 'border-red-400' : ''}`} />
            </FormGroup>
            <FormGroup label="Category" required error={errors.category}>
              <select value={form.category} onChange={(e) => set('category', e.target.value)}
                className={`input-field ${errors.category ? 'border-red-400' : ''}`}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Medicine Type">
              <select value={form.type} onChange={(e) => set('type', e.target.value)} className="input-field">
                {['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Soft Gel Capsule', 'Inhaler', 'Drops'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Price (৳)" required error={errors.price}>
              <input type="number" step="0.01" min="0" value={form.price} onChange={(e) => set('price', e.target.value)}
                placeholder="0.00" className={`input-field ${errors.price ? 'border-red-400' : ''}`} />
            </FormGroup>
            <FormGroup label="Availability">
              <select value={form.availability} onChange={(e) => set('availability', e.target.value)} className="input-field">
                <option>In Stock</option>
                <option>Out of Stock</option>
                <option>Low Stock</option>
              </select>
            </FormGroup>
            <FormGroup label="Manufacturer">
              <input value={form.manufacturer} onChange={(e) => set('manufacturer', e.target.value)}
                placeholder="e.g. Square Pharmaceuticals" className="input-field" />
            </FormGroup>
            <FormGroup label="Strength">
              <input value={form.strength} onChange={(e) => set('strength', e.target.value)}
                placeholder="e.g. 500mg" className="input-field" />
            </FormGroup>
            <FormGroup label="Pack Size">
              <input value={form.packSize} onChange={(e) => set('packSize', e.target.value)}
                placeholder="e.g. 10 tablets/strip" className="input-field sm:col-span-2" />
            </FormGroup>
          </div>
        </div>

        {/* Clinical Info */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Clinical Information</h2>
          <div className="space-y-4">
            <FormGroup label="Uses" required error={errors.uses}>
              <textarea value={form.uses} onChange={(e) => set('uses', e.target.value)}
                rows={3} placeholder="What is this medicine used for?" className={`input-field resize-none ${errors.uses ? 'border-red-400' : ''}`} />
            </FormGroup>
            <FormGroup label="Dosage Information">
              <textarea value={form.dosage} onChange={(e) => set('dosage', e.target.value)}
                rows={3} placeholder="Standard dosage instructions..." className="input-field resize-none" />
            </FormGroup>
            <FormGroup label="Side Effects">
              <textarea value={form.sideEffects} onChange={(e) => set('sideEffects', e.target.value)}
                rows={2} placeholder="List side effects (one per line)..." className="input-field resize-none" />
            </FormGroup>
            <FormGroup label="Precautions">
              <textarea value={form.precautions} onChange={(e) => set('precautions', e.target.value)}
                rows={2} placeholder="Important precautions and warnings..." className="input-field resize-none" />
            </FormGroup>
          </div>
        </div>

        {/* Image upload placeholder */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Medicine Image</h2>
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-primary-300 transition-colors cursor-pointer">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-600">Click to upload image</p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 2MB (image upload available in next phase)</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="flex-1 sm:flex-none btn-primary py-3 px-8 justify-center">
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save Medicine'}
          </button>
          <button type="button" onClick={() => { setForm(initialForm); setErrors({}); }}
            className="btn-secondary py-3 px-6">
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicine;
