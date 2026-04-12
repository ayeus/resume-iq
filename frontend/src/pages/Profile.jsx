import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Camera, FileText, LogOut, Mail, Target, Trophy, UserRound } from "lucide-react";
import api from "../api/axios";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useAuthStore } from "../store/authStore";
import { formatDate } from "../utils/formatters";

const container = {
  animate: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const item = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [newSkill, setNewSkill] = useState("");
  const { logout } = useAuthStore();
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      name: "",
      target_role: "",
      experience_level: "fresher",
      current_skills: [],
    },
  });

  const skills = watch("current_skills") || [];
  const initials = (profile?.name || profile?.email || "RI")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const load = async () => {
      const response = await api.get("/users/profile");
      setProfile(response.data.data);
      reset(response.data.data);
    };
    load();
  }, [reset]);

  const addSkill = () => {
    if (!newSkill.trim()) return;
    setValue("current_skills", [...skills, newSkill.trim()]);
    setNewSkill("");
  };

  const removeSkill = (skill) => {
    setValue(
      "current_skills",
      skills.filter((item) => item !== skill)
    );
  };

  const saveProfile = async (values) => {
    await api.put("/users/profile", values);
    toast.success("Profile updated");
  };

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/users/profile/photo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setProfile((current) => ({ ...current, profile_photo_url: response.data.data.profile_photo_url }));
    toast.success("Profile photo updated");
  };

  return (
    <motion.div
      className="grid gap-6 xl:grid-cols-[0.72fr_1fr]"
      variants={container}
      initial="initial"
      animate="animate"
    >
      <motion.aside variants={item} className="space-y-6">
        <div className="glass-panel overflow-hidden p-6">
          <div className="gradient-aurora -mx-6 -mt-6 border-b border-white/10 px-6 py-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/80">Profile</p>
            <div className="mt-6 flex items-center gap-4">
              {profile?.profile_photo_url ? (
                <img
                  src={profile.profile_photo_url}
                  alt="Profile"
                  className="h-24 w-24 rounded-[2rem] border border-white/10 object-cover shadow-violet"
                />
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-[2rem] bg-gradient-to-br from-violet-500 to-cyan-400 font-display text-3xl font-semibold text-white shadow-violet">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-3xl font-semibold text-white">{profile?.name || "Your profile"}</h2>
                <p className="mt-1 truncate text-sm text-slate-400">{profile?.email}</p>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                  Joined {formatDate(profile?.created_at)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10 py-5 text-center">
            <div>
              <p className="font-display text-2xl font-semibold text-white">0</p>
              <p className="mt-1 text-xs text-slate-500">Analyses</p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-white">--</p>
              <p className="mt-1 text-xs text-slate-500">Avg Score</p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-white">{skills.length}</p>
              <p className="mt-1 text-xs text-slate-500">Skills</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <Mail className="h-5 w-5 text-cyan-300" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Email</p>
                <p className="text-sm font-medium text-white">{profile?.email || "Not available"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <Target className="h-5 w-5 text-violet-300" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Target Role</p>
                <p className="text-sm font-medium text-white">{profile?.target_role || "Not set yet"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <Trophy className="h-5 w-5 text-amber-300" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Experience</p>
                <p className="text-sm font-medium text-white">{profile?.experience_level || "Fresher"}</p>
              </div>
            </div>
          </div>

          <label className="mt-6 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200">
            <Camera className="h-4 w-4" />
            Upload profile photo
            <input type="file" accept="image/*" onChange={uploadPhoto} className="hidden" />
          </label>

          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:border-red-400/40 hover:bg-red-500/15"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        <motion.div variants={item} className="glass-panel p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-500/15 text-violet-200">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-white">History</h3>
              <p className="text-sm text-slate-500">Your recent analysis activity will appear here.</p>
            </div>
          </div>
        </motion.div>
      </motion.aside>

      <motion.form variants={item} className="glass-panel space-y-5 p-6" onSubmit={handleSubmit(saveProfile)}>
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Settings</p>
          <h3 className="mt-2 font-display text-3xl font-semibold text-white">Tune your Resume IQ profile</h3>
          <p className="mt-2 text-sm text-slate-400">
            Keep your goals and skills fresh so your resume analysis can read the room a little better.
          </p>
        </div>

        <Input label="Name" {...register("name")} />
        <Input label="Target Role" {...register("target_role")} placeholder="SDE, Data Analyst, DevOps, PM..." />

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-300">Experience Level</span>
          <select
            className="w-full rounded-2xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-sm font-semibold text-white outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/20"
            {...register("experience_level")}
          >
            <option value="fresher">Fresher</option>
            <option value="1-2 years">1-2 years</option>
            <option value="3-5 years">3-5 years</option>
            <option value="5+">5+</option>
          </select>
        </label>

        <div>
          <span className="text-sm font-semibold text-slate-300">Current Skills</span>
          <div className="mt-2 flex gap-2">
            <input
              value={newSkill}
              onChange={(event) => setNewSkill(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSkill();
                }
              }}
              className="flex-1 rounded-2xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/20"
              placeholder="Add a skill"
            />
            <Button type="button" onClick={addSkill}>
              Add
            </Button>
          </div>
          <div className="mt-3 flex min-h-12 flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.025] p-3">
            {skills.length ? (
              skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-sm font-semibold text-violet-100 transition hover:border-violet-300/50 hover:bg-violet-500/20"
                >
                  {skill} x
                </button>
              ))
            ) : (
              <span className="text-sm text-slate-500">Add your strongest skills as profile tags.</span>
            )}
          </div>
        </div>

        <Button type="submit" className="h-[52px] w-full">
          Save Profile
        </Button>
      </motion.form>
    </motion.div>
  );
}
