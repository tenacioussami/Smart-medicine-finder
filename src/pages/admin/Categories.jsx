import { useState } from 'react';
import { Tag, Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { categories as initialCats } from '../../data/medicines';

const AdminCategories = () => {
  const [cats, setCats] = useState(initialCats.map((c, i) => ({ id: i + 1, name: c, count: Math.floor(Math.random() * 8) + 1 })));
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const add = () => {
    if (!newName.trim()) return;
    setCats(p => [...p, { id: Date.now(), name: newName.trim(), count: 0 }]);
    setNewName('');
  };
  const startEdit = (c) => { setEditId(c.id); setEditName(c.name); };
  const saveEdit = () => { setCats(p => p.map(c => c.id === editId ? { ...c, name: editName.trim() } : c)); setEditId(null); };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
          <Tag className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medicine Categories</h1>
          <p className="text-gray-500 text-sm">{cats.length} categories</p>
        </div>
      </div>

      {/* Add new */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-900 mb-3">Add New Category</h2>
        <div className="flex gap-3">
          <input value={newName} onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()}
            placeholder="Category name..." className="input-field flex-1 text-sm" />
          <button onClick={add} disabled={!newName.trim()}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-xl font-medium text-sm transition-colors">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      {/* List */}
      <div className="card p-0 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {cats.map(cat => (
            <div key={cat.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors">
              {editId === cat.id ? (
                <div className="flex items-center gap-2 flex-1 mr-3">
                  <input value={editName} onChange={e => setEditName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditId(null); }}
                    autoFocus className="input-field text-sm py-1.5 flex-1" />
                  <button onClick={saveEdit} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Check className="w-4 h-4" /></button>
                  <button onClick={() => setEditId(null)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                    <Tag className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{cat.name}</p>
                    <p className="text-xs text-gray-400">{cat.count} medicines</p>
                  </div>
                </div>
              )}
              {editId !== cat.id && (
                <div className="flex items-center gap-1">
                  <button onClick={() => startEdit(cat)} className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(cat.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-gray-900 mb-2">Delete Category?</h3>
            <p className="text-gray-600 text-sm mb-5">Medicines in this category won't be deleted, but they'll become uncategorised.</p>
            <div className="flex gap-3">
              <button onClick={() => { setCats(p => p.filter(c => c.id !== deleteId)); setDeleteId(null); }}
                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium text-sm">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 border border-gray-200 rounded-xl font-medium text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
