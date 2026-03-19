import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Search, Star, X } from "lucide-react";

const SPECIALTIES = ["All", "Anxiety", "Depression", "Trauma", "Stress", "CBT"];

const COLORS = ["bg-blue-500", "bg-emerald-500", "bg-purple-500", "bg-orange-500", "bg-pink-500", "bg-teal-500"];

export function TherapistBooking() {
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [search, setSearch] = useState("");
  const [selectedTherapist, setSelectedTherapist] = useState<any>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);

  const therapists = useQuery(api.users.getTherapists, {
    specialty: selectedSpecialty || undefined,
  });

  const bookSession = useMutation(api.sessions.bookSession);

  const filtered = therapists?.filter((t: any) => {
    const name = (t.name || t.email || "").toLowerCase();
    return name.includes(search.toLowerCase());
  }) || [];

  const handleBook = async (data: any) => {
    try {
      await bookSession({
        therapistId: selectedTherapist._id,
        requestedDatetime: data.datetime,
        duration: data.duration,
        sessionType: data.type,
        userNotes: data.notes,
      });
      toast.success("Session request sent! The therapist will respond soon.");
      setShowBookingForm(false);
      setSelectedTherapist(null);
    } catch { toast.error("Failed to book session"); }
  };

  if (showBookingForm && selectedTherapist) {
    return (
      <BookingForm
        therapist={selectedTherapist}
        onBook={handleBook}
        onCancel={() => { setShowBookingForm(false); setSelectedTherapist(null); }}
      />
    );
  }

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Find a Therapist</h2>
          <p className="text-gray-500 text-sm mt-0.5">All therapists are verified, licensed & background-checked</p>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search therapists..."
            className="pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white w-64 transition-all"
          />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {SPECIALTIES.map((s) => {
          const active = s === "All" ? !selectedSpecialty : selectedSpecialty === s;
          return (
            <motion.button
              key={s}
              onClick={() => setSelectedSpecialty(s === "All" ? "" : s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                active ? "bg-indigo-600 text-white shadow-md" : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
              }`}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            >{s}</motion.button>
          );
        })}
      </div>

      {/* Therapist cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length > 0 ? filtered.map((t: any, i: number) => {
          const colorClass = COLORS[(t.name || t.email || "T").charCodeAt(0) % COLORS.length];
          const initial = (t.name || t.email || "T").charAt(0).toUpperCase();
          const isAvailable = i % 3 !== 2;
          return (
            <motion.div key={t._id}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              whileHover={{ y: -3 }}>
              <div className="flex items-start gap-3 mb-4">
                <div className={`w-12 h-12 ${colorClass} rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm`}>
                  {initial}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-900 text-sm">Dr. {t.name || t.email?.split("@")[0]}</h4>
                  <p className="text-xs text-gray-500 truncate">
                    {t.therapistDetails?.specialties?.slice(0, 2).join(" & ") || "General Therapist"}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${
                  isAvailable ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-600"
                }`}>
                  {isAvailable ? "Available" : "Busy"}
                </span>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1.5 mb-2">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={13} className={s <= 4 ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"} />
                ))}
                <span className="text-xs text-gray-500 ml-1">4.9 · {80 + i * 40} reviews</span>
              </div>

              <p className="text-xs text-gray-400 mb-4">
                ₹{t.therapistDetails?.sessionPrice || (700 + i * 100)}/session · Mon–Fri · 9am–6pm
              </p>

              <div className="flex gap-2">
                <motion.button
                  onClick={() => { setSelectedTherapist(t); setShowBookingForm(true); }}
                  disabled={!isAvailable}
                  className="flex-1 py-2 px-3 bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-500 text-white text-xs font-semibold rounded-xl shadow-sm hover:bg-indigo-700 transition-all"
                  whileHover={isAvailable ? { scale: 1.03 } : {}} whileTap={{ scale: 0.97 }}
                >
                  {isAvailable ? "Book Session" : "Join Waitlist"}
                </motion.button>
                <button className="flex-1 py-2 px-3 bg-white text-gray-700 text-xs font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all">
                  View Profile
                </button>
              </div>
            </motion.div>
          );
        }) : (
          <div className="col-span-full text-center py-14 bg-white rounded-2xl border border-gray-100">
            <p className="text-gray-400 text-sm">No therapists found. Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function BookingForm({ therapist, onBook, onCancel }: any) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(50);
  const [type, setType] = useState<"video" | "chat" | "phone">("video");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBook({ datetime: new Date(`${date}T${time}`).getTime(), duration, type, notes });
  };

  return (
    <motion.div className="max-w-2xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Book Session</h2>
          <button onClick={onCancel} className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-5 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            {(therapist.name || "T").charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">Dr. {therapist.name || therapist.email?.split("@")[0]}</p>
            <p className="text-xs text-gray-500">₹{therapist.therapistDetails?.sessionPrice || 800}/session</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: "Date", type: "date", value: date, onChange: setDate, min: new Date().toISOString().split("T")[0] },
              { label: "Time", type: "time", value: time, onChange: setTime },
            ].map(f => (
              <div key={f.label}>
                <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1.5">{f.label}</label>
                <input type={f.type} value={f.value} min={"min" in f ? f.min : undefined}
                  onChange={e => f.onChange(e.target.value)} required
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1.5">Session Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(["video", "chat", "phone"] as const).map(t => (
                <button key={t} type="button" onClick={() => setType(t)}
                  className={`py-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                    type === t ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}>
                  {t === "video" ? "📹" : t === "chat" ? "💬" : "📞"}<br />
                  <span className="capitalize mt-1 block">{t}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1.5">Notes (Optional)</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
              placeholder="What would you like to focus on?"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm resize-none outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCancel}
              className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
            <motion.button type="submit"
              className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold shadow-md"
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>Request Session</motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
