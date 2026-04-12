import { useEffect, useState } from "react";
import { Search, Sparkles, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import { formatDate, shortText } from "../utils/formatters";

export default function JDLibrary() {
  const navigate = useNavigate();
  const [jds, setJds] = useState([]);
  const [selectedJD, setSelectedJD] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ label: "", company: "", role: "", raw_text: "" });

  const loadJds = async () => {
    const response = await api.get("/jds");
    setJds(response.data.data.items || []);
  };

  useEffect(() => {
    loadJds();
  }, []);

  const createJd = async () => {
    try {
      await api.post("/jds", form);
      toast.success("Job description saved");
      setForm({ label: "", company: "", role: "", raw_text: "" });
      setModalOpen(false);
      loadJds();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save JD");
    }
  };

  const toggleFavourite = async (jd) => {
    await api.patch(`/jds/${jd.id}`, {
      is_favourite: !jd.is_favourite,
      label: jd.label,
    });
    loadJds();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">JD Library</p>
          <h2 className="mt-2 font-display text-5xl font-semibold text-white">Save strong job descriptions and reuse them in seconds.</h2>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Sparkles className="mr-2 h-4 w-4" />
          Add New JD
        </Button>
      </div>

      <div className="space-y-4">
        {jds.map((jd) => (
          <motion.div key={jd.id} whileHover={{ y: -4 }} className="glass-panel p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="cursor-pointer" onClick={() => setSelectedJD(jd)}>
                <div className="flex items-center gap-3">
                  <div className="gradient-primary flex h-12 w-12 items-center justify-center rounded-full font-display font-semibold text-white">
                    {(jd.company || jd.label || "JD").slice(0, 1).toUpperCase()}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-white">{jd.label}</h3>
                  <button onClick={() => toggleFavourite(jd)} className={jd.is_favourite ? "text-amber-400" : "text-slate-500"}>
                    <Star className="h-5 w-5 fill-current" />
                  </button>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {jd.company || "Company not set"} - {jd.role || "Role not set"} - Saved {formatDate(jd.created_at)}
                </p>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-400">{shortText(jd.raw_text, 180)}</p>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setSelectedJD(jd)}>
                  View JD
                </Button>
                <Button onClick={() => navigate("/upload", { state: { jdText: jd.raw_text } })}>Use JD</Button>
              </div>
            </div>
          </motion.div>
        ))}
        {!jds.length ? (
          <div className="glass-panel p-12 text-center">
            <Search className="mx-auto mb-4 h-10 w-10 text-slate-500" />
            <p className="font-display text-2xl font-semibold text-white">No saved jobs yet</p>
            <p className="mt-2 text-slate-500">Extract keywords from a target role to build your library.</p>
          </div>
        ) : null}
      </div>

      <Modal open={modalOpen} title="Add Job Description" onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <input className="w-full rounded-xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-white outline-none focus:border-primary/70" placeholder="Label" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} />
          <input className="w-full rounded-xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-white outline-none focus:border-primary/70" placeholder="Company" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
          <input className="w-full rounded-xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-white outline-none focus:border-primary/70" placeholder="Role" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} />
          <textarea className="min-h-[240px] w-full rounded-xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-white outline-none focus:border-primary/70" placeholder="Paste job description" value={form.raw_text} onChange={(event) => setForm({ ...form, raw_text: event.target.value })} />
          <Button className="w-full" onClick={createJd}>
            Extract & Save
          </Button>
        </div>
      </Modal>

      <Modal open={Boolean(selectedJD)} title={selectedJD?.label || "Job Description"} onClose={() => setSelectedJD(null)}>
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            {selectedJD?.company || "Company not set"} - {selectedJD?.role || "Role not set"} - Saved {formatDate(selectedJD?.created_at)}
          </p>
          <pre className="whitespace-pre-wrap text-sm leading-7 text-slate-400">{selectedJD?.raw_text}</pre>
        </div>
      </Modal>
    </motion.div>
  );
}
