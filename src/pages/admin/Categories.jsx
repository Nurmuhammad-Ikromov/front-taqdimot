import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, ListChecks, Pencil, Trash2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/layout/AdminLayout';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { SkeletonRow } from '../../components/ui/Skeleton';
import { categoryAPI, eventAPI } from '../../services/api';

const iconOptions = ['Star', 'Lightbulb', 'Palette', 'Code', 'Mic', 'Target', 'Heart', 'Zap'];

const CategoryForm = ({ initial, eventId, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: initial?.name || '',
    maxScore: initial?.maxScore || 10,
    description: initial?.description || '',
    icon: initial?.icon || 'Star',
    order: initial?.order || 0,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { toast.error('Name is required'); return; }
    setLoading(true);
    try {
      await onSave({ ...form, eventId });
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Idea / Creativity" required />
      <Input label="Max Score" type="number" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: +e.target.value })} min="1" max="100" hint="Maximum score judges can give" />
      <Input label="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What to evaluate..." />
      <Input label="Order" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: +e.target.value })} />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} fullWidth>{initial ? 'Save' : 'Create'}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [activeEvent, setActiveEvent] = useState(null);

  const load = async () => {
    try {
      const evRes = await eventAPI.getActive();
      const ev = evRes.data.data;
      setActiveEvent(ev);
      if (ev) {
        const res = await categoryAPI.getAll(ev._id);
        setCategories(res.data.data);
      }
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (data) => {
    try {
      const res = await categoryAPI.create(data);
      setCategories((p) => [...p, res.data.data]);
      toast.success('Category created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); throw err; }
  };

  const handleUpdate = async (data) => {
    try {
      const res = await categoryAPI.update(modal.editing._id, data);
      setCategories((p) => p.map((c) => c._id === modal.editing._id ? res.data.data : c));
      toast.success('Category updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); throw err; }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await categoryAPI.delete(id);
      setCategories((p) => p.filter((c) => c._id !== id));
      toast.success('Category deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleCreateDefaults = async () => {
    if (!activeEvent) return;
    if (!window.confirm('This will add 5 default categories. Continue?')) return;
    try {
      const res = await categoryAPI.createDefaults(activeEvent._id);
      setCategories((p) => [...p, ...res.data.data]);
      toast.success('Default categories added!');
    } catch { toast.error('Failed'); }
  };

  const totalMax = categories.reduce((s, c) => s + c.maxScore, 0);

  return (
    <AdminLayout
      title="Categories"
      subtitle={`Total max score: ${totalMax} points`}
      actions={
        activeEvent && (
          <div className="flex gap-2">
            <Button variant="secondary" icon={Sparkles} size="sm" onClick={handleCreateDefaults}>Defaults</Button>
            <Button icon={Plus} size="sm" onClick={() => setModal({ open: true, editing: null })}>Add</Button>
          </div>
        )
      }
    >
      {!activeEvent && !loading ? (
        <div className="text-center py-20">
          <p className="text-slate-400">No active event. Activate an event first.</p>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl border border-slate-100">
          {[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ListChecks size={40} className="text-slate-300 mb-3" />
          <p className="text-slate-500 font-medium">No categories yet</p>
          <p className="text-slate-400 text-sm mt-1 mb-4">Add categories or use the defaults</p>
          <Button icon={Sparkles} onClick={handleCreateDefaults} variant="secondary">Add Default Categories</Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            {categories.map((cat, i) => (
              <motion.div key={cat._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-sm flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900">{cat.name}</p>
                  {cat.description && <p className="text-xs text-slate-400 mt-0.5">{cat.description}</p>}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-black text-primary-600">{cat.maxScore} pts</p>
                  <p className="text-xs text-slate-400">max score</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setModal({ open: true, editing: cat })} className="p-2 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDelete(cat._id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="bg-primary-50 rounded-2xl p-4 flex items-center justify-between">
            <span className="text-primary-700 font-semibold">Total Maximum Score</span>
            <span className="text-2xl font-black text-primary-700">{totalMax} pts</span>
          </div>
        </div>
      )}

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Edit Category' : 'Add Category'}
      >
        <CategoryForm
          initial={modal.editing}
          eventId={activeEvent?._id}
          onSave={modal.editing ? handleUpdate : handleCreate}
          onClose={() => setModal({ open: false, editing: null })}
        />
      </Modal>
    </AdminLayout>
  );
};

export default Categories;
