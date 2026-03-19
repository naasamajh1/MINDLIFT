import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import {
  Brain, Users, Stethoscope, BarChart3, Lock, Smartphone,
  ShieldCheck, BadgeCheck, Globe, ArrowRight, Star, ChevronRight
} from "lucide-react";

/* ─────────────── NAV ─────────────── */
function Navbar() {
  return (
    <motion.nav
      className="bg-white/95 backdrop-blur-xl border-b border-gray-100 px-4 sm:px-6 py-3.5 sticky top-0 z-50 shadow-sm"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <motion.div className="flex items-center gap-2.5" whileHover={{ scale: 1.02 }}>
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-base">M</span>
          </div>
          <span className="text-xl font-bold text-gray-900">MindLift</span>
        </motion.div>

        <div className="hidden md:flex items-center gap-8">
          {["Features", "Therapists", "Community", "Pricing"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`}
              className="text-gray-500 hover:text-gray-900 font-medium transition-colors text-sm">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link to="/login">
            <motion.button
              className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium hover:border-indigo-400 hover:text-indigo-600 transition-all"
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            >Sign In</motion.button>
          </Link>
          <Link to="/signup">
            <motion.button
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md"
              whileHover={{ scale: 1.02, boxShadow: "0 8px 20px rgba(79,70,229,0.35)" }}
              whileTap={{ scale: 0.97 }}
            >Get Started Free</motion.button>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

/* ─────────────── HERO ─────────────── */
const moods = [
  { emoji: "😌", label: "Calm" },
  { emoji: "😊", label: "Happy" },
  { emoji: "😔", label: "Sad" },
  { emoji: "😤", label: "Anxious" },
];

function HeroSection() {
  const [selectedMood, setSelectedMood] = useState(0);
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.25], [0, -30]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
  };
  const itemVariants = {
    hidden: { y: 24, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  };

  return (
    <motion.section
      className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12 sm:pt-24 sm:pb-16"
      style={{ opacity, y }}
    >
      <div className="grid lg:grid-cols-2 gap-14 items-center">
        {/* Left */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <motion.div variants={itemVariants} className="mb-6">
            <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block" />
              Mental Health Support Platform
            </span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl font-bold leading-tight text-gray-900 mb-4">
            Elevate Your<br />
            <span className="text-indigo-600">Mental Wellness</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-gray-500 text-lg leading-relaxed mb-8 max-w-md">
            Connect with licensed therapists, access AI-powered support, and join a community dedicated to mental health in a secure, privacy-first environment.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-3 mb-8">
            <Link to="/signup">
              <motion.button
                className="px-7 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl shadow-lg text-sm flex items-center gap-2"
                whileHover={{ scale: 1.04, boxShadow: "0 12px 30px rgba(79,70,229,0.4)" }}
                whileTap={{ scale: 0.97 }}
              >
                Get Started Free <ArrowRight size={16} />
              </motion.button>
            </Link>
            <Link to="/signup">
              <motion.button
                className="px-7 py-3.5 bg-white text-gray-700 font-semibold rounded-xl border border-gray-200 text-sm hover:border-gray-300 hover:bg-gray-50 transition-all shadow-sm"
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              >Join as Counsellor</motion.button>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-3">
            {["🔒 HIPAA Compliant", "✓ Verified Professionals", "⚡ 24/7 AI Support", "🛡️ Anonymous Options"].map((t) => (
              <span key={t} className="text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg">{t}</span>
            ))}
          </motion.div>
        </motion.div>

        {/* Right: Mood Widget Card */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 60, delay: 0.3 }}
        >
          <motion.div
            className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8"
            whileHover={{ boxShadow: "0 24px 60px rgba(0,0,0,0.1)" }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <h3 className="text-lg font-bold text-gray-800 mb-5">How are you feeling today?</h3>
            <div className="grid grid-cols-4 gap-3 mb-6">
              {moods.map((m, i) => (
                <motion.button
                  key={m.label}
                  onClick={() => setSelectedMood(i)}
                  className={`flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border-2 transition-all ${
                    selectedMood === i
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-gray-100 bg-gray-50 hover:border-gray-200"
                  }`}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <span className={`text-xs font-semibold ${selectedMood === i ? "text-indigo-600" : "text-gray-500"}`}>
                    {m.label}
                  </span>
                </motion.button>
              ))}
            </div>
            <Link to="/signup">
              <motion.button
                className="w-full py-3.5 bg-indigo-600 text-white font-semibold rounded-xl text-sm shadow-md"
                whileHover={{ scale: 1.02, boxShadow: "0 8px 24px rgba(79,70,229,0.4)" }}
                whileTap={{ scale: 0.97 }}
              >Log Mood & Get Support</motion.button>
            </Link>

            <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-100">
              {[["10K+", "Active Users"], ["500+", "Therapists"], ["98%", "Satisfaction"]].map(([n, l]) => (
                <div key={l} className="text-center">
                  <p className="text-xl font-bold text-indigo-600">{n}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}

/* ─────────────── STATS BAR ─────────────── */
function StatsBar() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const stats = [
    { n: "10K+", l: "Active Users" },
    { n: "500+", l: "Licensed Therapists" },
    { n: "98%", l: "Satisfaction Rate" },
    { n: "24/7", l: "Support Available" },
  ];
  return (
    <div ref={ref} className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 py-10">
      <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <motion.div key={s.l} className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.1 }}
          >
            <p className="text-4xl font-bold text-white mb-1">{s.n}</p>
            <p className="text-sm text-white/80 font-medium">{s.l}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── FEATURES ─────────────── */
const features = [
  { icon: Brain, title: "AI-Powered Support", desc: "24/7 intelligent mental health assistance and personalized coping strategies powered by advanced AI models.", color: "bg-pink-100 text-pink-600", highlight: true },
  { icon: Users, title: "Community Support", desc: "Connect with peers in moderated, safe spaces for shared experiences and mutual support.", color: "bg-teal-100 text-teal-600" },
  { icon: Stethoscope, title: "Licensed Therapists", desc: "Book sessions with verified, experienced mental health professionals who genuinely care.", color: "bg-indigo-100 text-indigo-600" },
  { icon: BarChart3, title: "Mood Tracking", desc: "Track your emotional wellness journey with actionable insights and pattern analysis over time.", color: "bg-orange-100 text-orange-600" },
  { icon: Lock, title: "Privacy First", desc: "End-to-end encrypted. Anonymous options available for complete peace of mind.", color: "bg-amber-100 text-amber-600" },
  { icon: Smartphone, title: "Mobile Ready", desc: "Access full support anywhere, anytime from any device with our fully responsive platform.", color: "bg-purple-100 text-purple-600" },
];

function FeaturesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <section id="features" ref={ref} className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
      <div className="mb-12">
        <motion.p className="text-indigo-600 font-semibold text-xs tracking-widest uppercase mb-3"
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}>
          WHAT WE OFFER
        </motion.p>
        <motion.h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4"
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.08 }}>
          Everything You Need for<br /><span className="text-indigo-600">Mental Wellness</span>
        </motion.h2>
        <motion.p className="text-gray-500 text-lg max-w-xl"
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.15 }}>
          Comprehensive tools and support for your mental health journey — all in one secure platform.
        </motion.p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            className={`rounded-2xl p-6 border transition-all duration-300 group cursor-pointer ${
              f.highlight
                ? "bg-gradient-to-br from-indigo-600 to-blue-700 border-transparent text-white shadow-xl"
                : "bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100"
            }`}
            initial={{ opacity: 0, y: 32 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 100 }}
            whileHover={{ y: -5 }}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${
              f.highlight ? "bg-white/20" : f.color
            }`}>
              <f.icon size={22} className={f.highlight ? "text-white" : ""} />
            </div>
            <h3 className={`text-lg font-bold mb-2 ${f.highlight ? "text-white" : "text-gray-900"}`}>{f.title}</h3>
            <p className={`text-sm leading-relaxed ${f.highlight ? "text-white/80" : "text-gray-500"}`}>{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────── HOW IT WORKS ─────────────── */
const steps = [
  { n: "1", title: "Create Your Account", desc: "Sign up in seconds and customize your privacy preferences to your comfort level." },
  { n: "2", title: "Connect & Support", desc: "Access AI chat, find therapists, or join community spaces tailored for you." },
  { n: "3", title: "Track Progress", desc: "Monitor your mental wellness journey with deep insights and milestone tracking." },
];

function HowItWorksSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  return (
    <section ref={ref} className="bg-gray-50 py-20 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <motion.p className="text-indigo-500 font-semibold text-xs tracking-widest uppercase mb-3"
            initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}>
            SIMPLE PROCESS
          </motion.p>
          <motion.h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3"
            initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.08 }}>
            How <span className="text-indigo-600">MindLift</span> Works
          </motion.h2>
          <motion.p className="text-gray-500"
            initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.15 }}>
            Get started in just 3 simple steps
          </motion.p>
        </div>

        <div className="relative grid md:grid-cols-3 gap-10">
          {/* Connector line */}
          <div className="hidden md:block absolute top-10 left-[18%] right-[18%] h-0.5 bg-gradient-to-r from-indigo-300 via-blue-300 to-teal-300" />
          {steps.map((s, i) => (
            <motion.div key={s.title} className="text-center relative"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={inView ? { scale: 1, opacity: 1 } : {}}
              transition={{ delay: 0.2 + i * 0.15, type: "spring" }}>
              <motion.div
                className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg relative z-10"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >{s.n}</motion.div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{s.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────── TESTIMONIALS ─────────────── */
const testimonials = [
  { name: "Sarah M.", role: "Product Designer", avatar: "S", color: "bg-blue-500", rating: 5, quote: '"MindLift has been a game-changer for my mental health journey. The AI support is incredibly helpful, and finding a therapist was seamless."' },
  { name: "James K.", role: "Software Engineer", avatar: "J", color: "bg-teal-500", rating: 5, quote: '"The community support groups are amazing. I\'ve connected with people who truly understand what I\'m going through. Highly recommended!"' },
  { name: "Emily R.", role: "Teacher", avatar: "E", color: "bg-orange-500", rating: 5, quote: '"Privacy was my biggest concern, and MindLift exceeded my expectations. The anonymous options made me feel safe to open up."' },
];

function TestimonialsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <section ref={ref} className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
      <div className="mb-12">
        <motion.p className="text-indigo-600 font-semibold text-xs tracking-widest uppercase mb-3"
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}>
          REAL STORIES
        </motion.p>
        <motion.h2 className="text-4xl sm:text-5xl font-bold text-gray-900"
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.08 }}>
          Loved by <span className="text-indigo-600">Thousands</span>
        </motion.h2>
        <motion.p className="text-gray-500 mt-3"
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.15 }}>
          Real stories from real people finding their path to wellness.
        </motion.p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {testimonials.map((t, i) => (
          <motion.div key={t.name}
            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
            initial={{ opacity: 0, y: 32 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 + i * 0.1 }}
            whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.07)" }}
          >
            <div className="flex gap-0.5 mb-4">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} size={16} className="text-amber-400 fill-amber-400" />
              ))}
            </div>
            <p className="text-gray-700 italic text-sm leading-relaxed mb-6">{t.quote}</p>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${t.color} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                {t.avatar}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                <p className="text-xs text-gray-500">{t.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ─────────────── PRIVACY / SECURITY ─────────────── */
const secFeatures = [
  { icon: Lock, title: "End-to-End Encryption", desc: "All messages and data are encrypted. No one can access your conversations.", color: "bg-amber-100 text-amber-600" },
  { icon: ShieldCheck, title: "HIPAA Compliant", desc: "We meet the highest healthcare data privacy standards required by US law.", color: "bg-blue-100 text-blue-600" },
  { icon: BadgeCheck, title: "Verified Professionals", desc: "Every therapist is background-checked, licensed, and verified before joining.", color: "bg-green-100 text-green-600" },
  { icon: Globe, title: "Anonymous Options", desc: "Choose to remain fully anonymous. Use a pseudonym. Your choice, always.", color: "bg-purple-100 text-purple-600" },
];

function PrivacySection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  return (
    <section ref={ref} className="bg-gray-50 py-20 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.1 }}>
            <p className="text-indigo-600 font-semibold text-xs tracking-widest uppercase mb-3">YOUR PRIVACY MATTERS</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-5">
              Built With<br /><span className="text-indigo-600">Security First</span>
            </h2>
            <p className="text-gray-500 leading-relaxed text-lg">
              We take your mental health data seriously. Every conversation, session, and mood log is protected with industry-leading security standards.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-4">
            {secFeatures.map((f, i) => (
              <motion.div key={f.title}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
                initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.15 + i * 0.1 }}
                whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}
              >
                <div className={`w-11 h-11 ${f.color} rounded-xl flex items-center justify-center mb-3`}>
                  <f.icon size={20} />
                </div>
                <h4 className="font-bold text-gray-900 text-sm mb-1">{f.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────── CTA ─────────────── */
function CTASection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  return (
    <section ref={ref} className="bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 py-20 sm:py-24">
      <div className="max-w-3xl mx-auto px-4 text-center">
        <motion.h2 className="text-4xl sm:text-5xl font-bold text-white mb-4"
          initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}>
          Ready to Begin Your Journey?
        </motion.h2>
        <motion.p className="text-white/80 text-lg mb-10"
          initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1 }}>
          Join over 10,000 people who have found peace, support, and clarity with MindLift.
        </motion.p>
        <motion.div className="flex flex-wrap justify-center gap-4"
          initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2 }}>
          <Link to="/signup">
            <motion.button className="px-8 py-3.5 bg-white text-indigo-700 font-bold rounded-xl shadow-xl text-sm"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              Get Started Free
            </motion.button>
          </Link>
          <Link to="/signup">
            <motion.button className="px-8 py-3.5 bg-white/10 border border-white/30 text-white font-bold rounded-xl text-sm hover:bg-white/20 transition-all"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              Browse Therapists
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────── FOOTER ─────────────── */
function Footer() {
  return (
    <>
      {/* Crisis bar */}
      <div className="bg-gray-900 py-3 text-center">
        <p className="text-gray-400 text-sm">
          If you are in crisis, please call{" "}
          <span className="text-white font-bold">988 Suicide & Crisis Lifeline</span>{" "}
          — free, confidential, 24/7.
        </p>
      </div>

      <footer className="bg-[#0d1117] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">M</span>
                </div>
                <span className="text-white font-bold text-lg">MindLift</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Your trusted partner in mental wellness, providing support whenever you need it.
              </p>
            </div>
            <div>
              <h4 className="text-gray-300 font-semibold text-sm mb-4 tracking-wide uppercase">Quick Links</h4>
              <ul className="space-y-2.5">
                {["Get Started", "Sign In", "For Therapists"].map(l => (
                  <li key={l}><Link to="/signup" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-gray-300 font-semibold text-sm mb-4 tracking-wide uppercase">Company</h4>
              <ul className="space-y-2.5">
                {["About", "Privacy Policy", "Terms"].map(l => (
                  <li key={l}><a href="#" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-gray-300 font-semibold text-sm mb-4 tracking-wide uppercase">Crisis Support</h4>
              <div className="bg-red-950/50 border border-red-800/40 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">If you're in crisis, call:</p>
                <p className="text-red-400 text-3xl font-bold">988</p>
                <p className="text-gray-500 text-xs mt-0.5">Suicide & Crisis Lifeline</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center">
            <p className="text-gray-600 text-sm">© 2026 MindLift. All rights reserved. Your mental wellness partner.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

/* ─────────────── PAGE ─────────────── */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <StatsBar />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <PrivacySection />
      <CTASection />
      <Footer />
    </div>
  );
}
