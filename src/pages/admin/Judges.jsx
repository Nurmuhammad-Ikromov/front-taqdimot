import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserCheck, Plus, Trash2, QrCode, RefreshCw, Copy, Check, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/layout/AdminLayout';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { SkeletonRow } from '../../components/ui/Skeleton';
import { judgeAPI, eventAPI } from '../../services/api';

const QRModal = ({ judge, onClose }) => {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    judgeAPI.getQR(judge._id).then((res) => {
      setQrData(res.data.data);
      setLoading(false);
    });
  }, [judge._id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(qrData?.url || '');
    toast.success('Link copied!');
  };

  return (
    <div className="text-center space-y-4">
      <div>
        <p className="font-bold text-slate-900">{judge.name}</p>
        <p className="text-sm text-slate-400">Judge Access Link</p>
      </div>
      {loading ? (
        <div className="w-48 h-48 mx-auto bg-slate-100 rounded-2xl animate-pulse" />
      ) : (
        <>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 inline-block">
            <QRCodeSVG value={qrData?.url || ''} size={200} level="M" />
          </div>
          <div className="bg-slate-50 rounded-xl p-3 text-xs font-mono text-slate-500 break-all text-left">
            {qrData?.url}
          </div>
          <div className="flex gap-2">
            <Button fullWidth icon={Copy} variant="secondary" onClick={handleCopy}>Copy Link</Button>
            <Button fullWidth icon={ExternalLink} onClick={() => window.open(qrData?.url, '_blank')}>Open</Button>
          </div>
        </>
      )}
    </div>
  );
};

const GenerateForm = ({ eventId, onGenerated, onClose }) => {
  const [form, setForm] = useState({ name: '', count: 1 });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name && form.count <= 1) { toast.error('Judge name is required'); return; }
    setLoading(true);
    try {
      const res = await judgeAPI.generate({ ...form, eventId });
      const data = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
      onGenerated(data);
      toast.success(`${data.length} judge(s) generated!`);
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Judge Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
        placeholder="e.g. Ahmed's Parent" hint="For bulk generation, this becomes the prefix" />
      <Input label="Count" type="number" value={form.count} onChange={(e) => setForm({ ...form, count: +e.target.value })}
        min="1" max="50" hint="Generate multiple judges at once (max 50)" />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} fullWidth>Generate</Button>
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
};

const Judges = () => {
  const [judges, setJudges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeEvent, setActiveEvent] = useState(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [qrJudge, setQrJudge] = useState(null);
  const [copied, setCopied] = useState(null);

  const load = async () => {
    try {
      const evRes = await eventAPI.getActive();
      const ev = evRes.data.data;
      setActiveEvent(ev);
      if (ev) {
        const res = await judgeAPI.getAll(ev._id);
        setJudges(res.data.data);
      }
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this judge?')) return;
    try {
      await judgeAPI.delete(id);
      setJudges((p) => p.filter((j) => j._id !== id));
      toast.success('Judge removed');
    } catch { toast.error('Failed'); }
  };

  const handleReset = async (id) => {
    if (!window.confirm('Reset this judge? Their votes will be cleared.')) return;
    try {
      const res = await judgeAPI.reset(id);
      setJudges((p) => p.map((j) => j._id === id ? res.data.data : j));
      toast.success('Judge reset');
    } catch { toast.error('Failed'); }
  };

  const copyLink = async (judge) => {
    const url = `${window.location.origin}/judge/${judge.judgeToken}`;
    await navigator.clipboard.writeText(url);
    setCopied(judge._id);
    toast.success('Link copied!');
    setTimeout(() => setCopied(null), 2000);
  };

  const submittedCount = judges.filter((j) => j.hasSubmitted).length;

  return (
    <AdminLayout
      title="Judges"
      subtitle={`${submittedCount}/${judges.length} submitted`}
      actions={
        activeEvent && (
          <Button icon={Plus} onClick={() => setGenerateOpen(true)}>Generate Judge</Button>
        )
      }
    >
      {!activeEvent && !loading ? (
        <div className="text-center py-20">
          <p className="text-slate-400">No active event. Activate an event first.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {judges.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-100 p-4 text-center shadow-sm">
                <p className="text-2xl font-black text-slate-900">{judges.length}</p>
                <p className="text-xs text-slate-400 mt-1">Total Judges</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 p-4 text-center shadow-sm">
                <p className="text-2xl font-black text-emerald-600">{submittedCount}</p>
                <p className="text-xs text-slate-400 mt-1">Submitted</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 p-4 text-center shadow-sm">
                <p className="text-2xl font-black text-amber-500">{judges.length - submittedCount}</p>
                <p className="text-xs text-slate-400 mt-1">Pending</p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-100">
              {[...Array(4)].map((_, i) => <SkeletonRow key={i} />)}
            </div>
          ) : judges.length === 0 ? (
            <div className="text-center py-16">
              <UserCheck size={40} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-400">No judges yet. Generate judge links to share with parents.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              {judges.map((judge, i) => (
                <motion.div key={judge._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-4 p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold text-sm">
                    {judge.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{judge.name}</p>
                    <p className="text-xs text-slate-400 font-mono truncate">{judge.judgeToken}</p>
                  </div>
                  <Badge variant={judge.hasSubmitted ? 'success' : 'warning'} dot>
                    {judge.hasSubmitted ? 'Submitted' : 'Pending'}
                  </Badge>
                  <div className="flex gap-1">
                    <button onClick={() => copyLink(judge)} className="p-2 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600">
                      {copied === judge._id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                    <button onClick={() => setQrJudge(judge)} className="p-2 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600">
                      <QrCode size={14} />
                    </button>
                    <button onClick={() => handleReset(judge._id)} className="p-2 rounded-lg hover:bg-amber-50 text-slate-400 hover:text-amber-500">
                      <RefreshCw size={14} />
                    </button>
                    <button onClick={() => handleDelete(judge._id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal isOpen={generateOpen} onClose={() => setGenerateOpen(false)} title="Generate Judge">
        <GenerateForm
          eventId={activeEvent?._id}
          onGenerated={(judges) => setJudges((p) => [...p, ...judges])}
          onClose={() => setGenerateOpen(false)}
        />
      </Modal>

      <Modal isOpen={!!qrJudge} onClose={() => setQrJudge(null)} title="Judge QR Code">
        {qrJudge && <QRModal judge={qrJudge} onClose={() => setQrJudge(null)} />}
      </Modal>
    </AdminLayout>
  );
};

export default Judges;
