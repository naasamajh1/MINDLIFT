import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Plus, Calendar as CalendarIcon } from "lucide-react";

const MOODS = [
  { emoji: "😌", label: "Calm", score: 7 },
  { emoji: "😊", label: "Happy", score: 9 },
  { emoji: "😔", label: "Sad", score: 3 },
  { emoji: "😤", label: "Anxious", score: 4 },
  { emoji: "😠", label: "Angry", score: 2 },
  { emoji: "😴", label: "Tired", score: 4 },
  { emoji: "🤩", label: "Excited", score: 8 },
  { emoji: "😶", label: "Numb", score: 5 },
];

export function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [isLogging, setIsLogging] = useState(false);

  // Queries
  const moodStats = useQuery(api.mood.getMoodStats, { days: 30 });
  const moodHistory = useQuery(api.mood.getMoodHistory, { days: 35 });
  const logMood = useMutation(api.mood.logMood);

  // Determine if today was already logged
  const todayEntry = useMemo(() => {
    if (!moodHistory) return null;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    return moodHistory.find((log: any) => {
      const logDate = new Date(log._creationTime);
      return `${logDate.getFullYear()}-${logDate.getMonth()}-${logDate.getDate()}` === todayStr;
    });
  }, [moodHistory]);

  // Prepopulate form if today already logged
  useEffect(() => {
    if (todayEntry) {
      const idx = MOODS.findIndex(m => m.score === todayEntry.moodScore);
      if (idx !== -1) setSelectedMood(idx);
      setNote(todayEntry.notes || "");
    }
  }, [todayEntry]);

  const handleSave = async () => {
    if (selectedMood === null) { toast.error("Please select a mood"); return; }
    setIsLogging(true);
    try {
      await logMood({ moodScore: MOODS[selectedMood].score, notes: note || undefined });
      
      if (todayEntry) {
        toast.success("Today's mood updated! 📝");
      } else {
        toast.success("Mood logged successfully! 🎉");
      }
    } catch { 
      toast.error("Failed to log mood"); 
    } finally { 
      setIsLogging(false); 
    }
  };

  const clearAllLogs = useMutation(api.clearData.clearAllMoodLogs);

  const handleClearData = async () => {
    if (confirm("Are you sure you want to delete ALL your mood entries and start fresh?")) {
      try {
        await clearAllLogs();
        toast.success("All previous mood entries removed! Started fresh. 🌱");
        setSelectedMood(null);
        setNote("");
      } catch {
        toast.error("Failed to clear data.");
      }
    }
  };

  // Generate calendar days for the UI
  const calendarDays = useMemo(() => {
    if (!moodHistory) return [];
    
    // Create map of DateString -> emoji
    const logsByDate = new Map();
    moodHistory.forEach((log: any) => {
      const d = new Date(log._creationTime);
      const str = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      // Find the corresponding emoji for the score
      const moodDef = MOODS.find(m => m.score === log.moodScore);
      if (!logsByDate.has(str)) {
        logsByDate.set(str, moodDef?.emoji || "😶");
      }
    });

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const todayStr = `${year}-${month}-${now.getDate()}`;
    
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    
    // Add empty padding for the start of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push({ isPadding: true });
    }
    
    // Add actual days
    for (let i = 1; i <= daysInMonth; i++) {
      const str = `${year}-${month}-${i}`;
      days.push({
        isPadding: false,
        date: i,
        hasEntry: logsByDate.has(str),
        emoji: logsByDate.get(str),
        isToday: str === todayStr,
        isFuture: i > now.getDate()
      });
    }
    
    return days;
  }, [moodHistory]);

  const now = new Date();
  const monthLabel = `${now.toLocaleString("en-US", { month: "long" })} ${now.getFullYear()} Overview`;

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mood Tracker</h2>
          <p className="text-gray-500 text-sm mt-0.5">Track your emotional wellness every day</p>
        </div>
        <div className="flex gap-3">
          <motion.button
            onClick={handleClearData}
            className="px-4 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 text-sm font-semibold rounded-xl shadow-sm transition-colors"
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            Start Fresh
          </motion.button>
          {!todayEntry && (
            <motion.button
              onClick={() => document.getElementById("log-mood-card")?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md"
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            >
              <Plus size={16} /> Log Today's Mood
            </motion.button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Log Card */}
        <motion.div id="log-mood-card"
          className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-gray-900">
              {todayEntry ? "Edit Today's Mood" : "Log Today's Mood"}
            </h3>
            {todayEntry && (
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Logged
              </span>
            )}
          </div>

          {/* Emoji Grid */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {MOODS.map((m, i) => (
              <motion.button key={m.label} onClick={() => setSelectedMood(i)}
                className={`flex flex-col items-center gap-1.5 py-4 rounded-2xl border-2 transition-all ${
                  selectedMood === i
                    ? "border-indigo-500 bg-indigo-50 shadow-[0_0_0_2px_rgba(99,102,241,0.1)]"
                    : "border-gray-100 bg-gray-50 hover:border-gray-200 hover:bg-gray-100"
                }`}
                whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                <AnimatePresence mode="wait">
                  <motion.span key={selectedMood === i ? "sel" : "unsel"}
                    className="text-3xl"
                    initial={{ scale: 0.7 }} animate={{ scale: 1 }} exit={{ scale: 0.7 }}>
                    {m.emoji}
                  </motion.span>
                </AnimatePresence>
                <span className={`text-xs font-semibold ${selectedMood === i ? "text-indigo-600" : "text-gray-500"}`}>
                  {m.label}
                </span>
              </motion.button>
            ))}
          </div>

          {/* Note */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2">
              Add a Note (Optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's on your mind today..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-none transition-all bg-white"
            />
          </div>

          <motion.button
            onClick={handleSave}
            disabled={isLogging || selectedMood === null}
            className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white font-semibold rounded-xl shadow-md flex items-center justify-center gap-2 hover:from-indigo-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
            whileHover={selectedMood !== null ? { scale: 1.01, boxShadow: "0 8px 24px rgba(79,70,229,0.3)" } : {}}
            whileTap={{ scale: 0.98 }}
          >
            {isLogging ? "Saving..." : (todayEntry ? "Update Today's Mood" : "Save Mood Entry")}
          </motion.button>
        </motion.div>

        {/* Monthly Overview Card */}
        <motion.div
          className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-gray-900">{monthLabel}</h3>
            <CalendarIcon size={18} className="text-gray-400" />
          </div>

          {/* Calendar header */}
          <div className="grid grid-cols-7 gap-1 mb-3">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
              <div key={i} className="text-center text-[10px] uppercase tracking-wider font-semibold text-gray-400">{d}</div>
            ))}
          </div>

          {/* Calendar rows - Month View */}
          <div className="grid grid-cols-7 gap-y-3 gap-x-2 mb-7">
            {calendarDays.map((d: any, i) => {
              if (d.isPadding) return <div key={`pad-${i}`} className="aspect-square" />;

              return (
                <motion.div key={i}
                  className="flex flex-col items-center gap-1 relative"
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.015 }}>
                  <div className={`w-9 h-9 aspect-square rounded-full flex items-center justify-center transition-all ${
                    d.hasEntry
                      ? (d.isToday ? "bg-indigo-100 border border-indigo-400 shadow-sm z-10" : "bg-indigo-50 border border-indigo-200 hover:scale-110 cursor-default")
                      : (d.isToday ? "bg-white border-2 border-dashed border-indigo-300 text-indigo-600" : (d.isFuture ? "opacity-30 text-gray-300" : "bg-gray-50 border border-gray-100 text-gray-400"))
                  }`}>
                    {d.hasEntry
                      ? <span className="text-lg leading-none" title={d.isToday ? "Today" : `Day ${d.date}`}>{d.emoji}</span>
                      : <span className="text-xs font-semibold">{d.date}</span>
                    }
                  </div>
                  {d.isToday && !d.hasEntry && (
                    <span className="absolute -bottom-3 text-[9px] font-bold text-indigo-500 uppercase tracking-widest">Today</span>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { 
                value: moodStats?.streak || 0, 
                label: "Day Streak", 
                suffix: <Flame size={14} className="text-orange-500 inline ml-1" />, 
                color: "text-gray-900",
                bg: "bg-orange-50/50"
              },
              { 
                value: `${moodStats?.totalEntries ? Math.round((moodStats?.totalEntries / 30) * 100) : 0}%`, 
                label: "Log Rate (30d)", 
                color: "text-emerald-600",
                bg: "bg-emerald-50/50"
              },
              { 
                value: moodStats?.totalEntries || 0, 
                label: "Total Entries", 
                color: "text-indigo-600",
                bg: "bg-indigo-50/50"
              },
            ].map((s) => (
              <div key={s.label} className={`${s.bg} rounded-xl p-3.5 text-center border border-gray-100/50`}>
                <p className={`text-xl font-bold flex items-center justify-center ${s.color}`}>
                  {s.value}{s.suffix}
                </p>
                <p className="text-[11px] text-gray-500 mt-1 font-medium tracking-wide uppercase">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
