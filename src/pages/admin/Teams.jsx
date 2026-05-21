import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Users, Pencil, Trash2, Search, Play, StopCircle, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/layout/AdminLayout';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input, { Textarea } from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { teamAPI, eventAPI } from '../../services/api';

const MemberInput = ({ members, onChange }) => {
  const [input, setInput] = useState('');
  const addMember = () => {
    const trimmed = input.trim();
    if (trimmed && !members.includes(trimmed)) {
      onChange([...members, trimmed]);
      setInput('');
    }
  };
  return (
    <div>
      <label className="text-sm font-medium text-slate-700 block mb-1.5">Team Members</label>
      <div className="flex gap-2 mb-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMember())}
          placeholder="Member name, press Enter"
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <Button size="sm" onClick={addMember} type="button">Add</Button>
      </div>
      {members.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {members.map((m, i) => (
            <span key={i} className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-full">
              {m}
              <button type="button" onClick={() => onChange(members.filter((_, j) => j !== i))} className="hover:text-red-500">
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

const TeamForm = ({ initial, eventId, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: initial?.name || '',
    members: initial?.members || [],
    projectName: initial?.projectName || '',
    description: initial?.description || '',
    order: initial?.order || 0,
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(initial?.image || null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.projectName) { toast.error('Name and project name are required'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('members', JSON.stringify(form.members));
      fd.append('projectName', form.projectName);
      fd.append('description', form.description);
      fd.append('eventId', eventId);
      fd.append('order', form.order);
      if (image) fd.append('image', image);
      await onSave(fd);
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Team Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. React Masters" required />
      <MemberInput members={form.members} onChange={(m) => setForm({ ...form, members: m })} />
      <Input label="Project Name" value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} placeholder="e.g. Online Store" required />
      <Textarea label="Project Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." rows={3} />
      <Input label="Order" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: +e.target.value })} hint="Display order (lower = first)" />

      <div>
        <label className="text-sm font-medium text-slate-700 block mb-1.5">Team Logo / Image</label>
        <div className="flex items-center gap-3">
          {preview && <img src={preview} alt="preview" className="w-16 h-16 rounded-xl object-cover border border-slate-200" />}
          <button type="button" onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-200 text-slate-500 hover:border-primary-400 hover:text-primary-600 text-sm transition-colors"
          >
            <Upload size={16} /> Upload Image
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} fullWidth>{initial ? 'Save Changes' : 'Create Team'}</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
};

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [search, setSearch] = useState('');
  const [activeEvent, setActiveEvent] = useState(null);
  const [presentingId, setPresentingId] = useState(null);

  const load = async () => {
    try {
      const evRes = await eventAPI.getActive();
      const ev = evRes.data.data;
      setActiveEvent(ev);
      if (ev) {
        const res = await teamAPI.getAll(ev._id);
        setTeams(res.data.data);
        setPresentingId(ev.presentingTeamId);
      }
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (fd) => {
    try {
      const res = await teamAPI.create(fd);
      setTeams((p) => [...p, res.data.data]);
      toast.success('Team created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); throw err; }
  };

  const handleUpdate = async (fd) => {
    try {
      const res = await teamAPI.update(modal.editing._id, fd);
      setTeams((p) => p.map((t) => t._id === modal.editing._id ? res.data.data : t));
      toast.success('Team updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); throw err; }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this team?')) return;
    try {
      await teamAPI.delete(id);
      setTeams((p) => p.filter((t) => t._id !== id));
      toast.success('Team deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleSetPresenting = async (teamId) => {
    if (!activeEvent) return;
    const newId = presentingId === teamId ? null : teamId;
    try {
      await eventAPI.setPresenting(activeEvent._id, newId);
      setPresentingId(newId);
      setTeams((p) => p.map((t) => ({ ...t, isPresenting: t._id === newId })));
      toast.success(newId ? 'Team set as presenting' : 'Presentation stopped');
    } catch { toast.error('Failed'); }
  };

  const filtered = teams.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.projectName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout
      title="Teams"
      subtitle={activeEvent ? activeEvent.title : 'No active event'}
      actions={
        activeEvent && (
          <Button icon={Plus} onClick={() => setModal({ open: true, editing: null })}>Add Team</Button>
        )
      }
    >
      {!activeEvent && !loading && (
        <div className="text-center py-20">
          <p className="text-slate-400">No active event. Please activate an event first.</p>
        </div>
      )}

      {activeEvent && (
        <div className="space-y-4">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teams..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            />
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users size={40} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-400">{search ? 'No teams match your search' : 'No teams yet. Add your first team!'}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((team) => (
                <motion.div key={team._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-2xl border overflow-hidden shadow-sm transition-all
                    ${team.isPresenting ? 'border-primary-300 ring-2 ring-primary-200' : 'border-slate-100'}
                  `}
                >
                  {team.image ? (
                    <img src={team.image} alt={team.name} className="w-full h-28 object-cover" />
                  ) : (
                    <div className="w-full h-28 bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center">
                      <span className="text-4xl font-black text-primary-300">{team.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <h3 className="font-bold text-slate-900">{team.name}</h3>
                        <p className="text-xs text-primary-600 font-medium">{team.projectName}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setModal({ open: true, editing: team })} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(team._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {team.members.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {team.members.map((m, i) => (
                          <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{m}</span>
                        ))}
                      </div>
                    )}

                    <button
                      onClick={() => handleSetPresenting(team._id)}
                      className={`mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-colors
                        ${team.isPresenting
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                        }`}
                    >
                      {team.isPresenting ? <><StopCircle size={13} /> Stop Presenting</> : <><Play size={13} /> Now Presenting</>}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Edit Team' : 'Add Team'}
      >
        <TeamForm
          initial={modal.editing}
          eventId={activeEvent?._id}
          onSave={modal.editing ? handleUpdate : handleCreate}
          onClose={() => setModal({ open: false, editing: null })}
        />
      </Modal>
    </AdminLayout>
  );
};

export default Teams;
