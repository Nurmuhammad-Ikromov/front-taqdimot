import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Calendar, Pencil, Trash2, Zap, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/layout/AdminLayout';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input, { Textarea } from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { eventAPI } from '../../services/api';

const EventForm = ({ initial, onSave, onClose }) => {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    date: initial?.date ? initial.date.slice(0, 10) : '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.date) { toast.error('Title and date are required'); return; }
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Event Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. 8-B Project Presentation Day" required />
      <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Event description..." rows={3} />
      <Input label="Event Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} fullWidth>{initial ? 'Save Changes' : 'Create Event'}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
};

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });

  const load = async () => {
    try {
      const res = await eventAPI.getAll();
      setEvents(res.data.data);
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (data) => {
    try {
      const res = await eventAPI.create(data);
      setEvents((p) => [res.data.data, ...p]);
      toast.success('Event created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create'); throw err; }
  };

  const handleUpdate = async (data) => {
    try {
      const res = await eventAPI.update(modal.editing._id, data);
      setEvents((p) => p.map((e) => e._id === modal.editing._id ? res.data.data : e));
      toast.success('Event updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); throw err; }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event and all its data?')) return;
    try {
      await eventAPI.delete(id);
      setEvents((p) => p.filter((e) => e._id !== id));
      toast.success('Event deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleActivate = async (id) => {
    try {
      const res = await eventAPI.activate(id);
      setEvents((p) => p.map((e) => ({ ...e, isActive: e._id === id })));
      toast.success('Event activated!');
    } catch { toast.error('Failed to activate'); }
  };

  return (
    <AdminLayout
      title="Events"
      subtitle="Manage presentation events"
      actions={<Button icon={Plus} onClick={() => setModal({ open: true, editing: null })}>New Event</Button>}
    >
      {loading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
            <Calendar size={32} className="text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-700">No Events Yet</h2>
          <p className="text-slate-400 mt-2 mb-6">Create your first event to get started</p>
          <Button icon={Plus} onClick={() => setModal({ open: true, editing: null })}>Create Event</Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <motion.div key={event._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-2xl border p-5 shadow-sm ${event.isActive ? 'border-primary-200 ring-1 ring-primary-200' : 'border-slate-100'}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {event.isActive && <Badge variant="success" dot>Active</Badge>}
                  {event.isFinished && <Badge variant="warning">Finished</Badge>}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setModal({ open: true, editing: event })} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(event._id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <h3 className="font-bold text-slate-900 text-lg leading-snug">{event.title}</h3>
              {event.description && <p className="text-sm text-slate-500 mt-1 line-clamp-2">{event.description}</p>}

              <div className="flex items-center gap-1 mt-3 text-sm text-slate-400">
                <Calendar size={14} />
                {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>

              {!event.isActive && (
                <button onClick={() => handleActivate(event._id)}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-primary-200 text-primary-600 hover:bg-primary-50 font-semibold text-sm transition-colors"
                >
                  <Zap size={15} /> Activate
                </button>
              )}
              {event.isActive && (
                <div className="mt-4 flex items-center justify-center gap-2 py-2.5 bg-emerald-50 rounded-xl text-emerald-600 text-sm font-medium">
                  <CheckCircle size={15} /> Currently Active
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Edit Event' : 'Create Event'}
      >
        <EventForm
          initial={modal.editing}
          onSave={modal.editing ? handleUpdate : handleCreate}
          onClose={() => setModal({ open: false, editing: null })}
        />
      </Modal>
    </AdminLayout>
  );
};

export default Events;
