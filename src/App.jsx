import { useState } from "react";

/*
  Purple Spider Agency — Production Pricing Estimator
  Interactive tool for prospects to get a ballpark range
*/

// ─── PRICING DATA ───────────────────────────────────────

const CONTENT_TYPES = [
  { id: "product", label: "Product Photography", base: [2500, 5000], icon: "📦" },
  { id: "lifestyle", label: "Lifestyle Photo or Video", base: [4000, 8000], icon: "🌿" },
  { id: "campaign", label: "Brand Campaign Content", base: [8000, 18000], icon: "🎯" },
  { id: "ugc", label: "UGC-Style / Organic Social Ads", base: [2000, 5000], icon: "📱" },
  { id: "bts", label: "Behind-The-Scenes or Process", base: [2000, 4000], icon: "🎬" },
  { id: "creative", label: "Creative Development", base: [3000, 8000], icon: "💡" },
  { id: "full", label: "Multiple / Full Campaign", base: [15000, 40000], icon: "⚡" },
];

const DELIVERABLE_TYPES = [
  { id: "photo", label: "Photography" },
  { id: "video_short", label: "Short-form Video" },
  { id: "video_long", label: "Long-form Video" },
  { id: "photo_video", label: "Photo + Video" },
  { id: "not_sure", label: "Not sure yet — help me figure it out" },
];

const PHOTO_QTY = [
  { id: "photo_small", label: "5–15 final images", mult: [1, 1] },
  { id: "photo_med", label: "15–30 final images", mult: [1.3, 1.4] },
  { id: "photo_large", label: "30+ final images", mult: [1.6, 1.8] },
];

const VIDEO_SHORT = { id: "video_short", label: "1–2 short-form videos (15–60s)", mult: [1.2, 1.3] };
const VIDEO_LONG = { id: "video_long", label: "1 long-form video (2–5 min)", mult: [1.5, 1.6] };
const PHOTO_VIDEO_BUNDLE = { id: "photo_video", label: "Multiple videos + photo", mult: [1.8, 2.2] };

const SHOOT_DAYS = [
  { id: "half", label: "Half day (4 hrs)", mult: [0.7, 0.8] },
  { id: "one", label: "1 full day", mult: [1, 1] },
  { id: "two", label: "2 days", mult: [1.7, 1.8] },
  { id: "three_plus", label: "3+ days", mult: [2.4, 2.8] },
  { id: "unsure", label: "Not sure yet", mult: [1, 1] },
];

const CREW_SIZE = [
  { id: "minimal", label: "Just the essentials (1–2 people)", desc: "Photographer/videographer + assistant", mult: [0.8, 0.9] },
  { id: "standard", label: "Standard crew (3–5 people)", desc: "Photo, video, styling, HMU, assistant", mult: [1, 1] },
  { id: "full", label: "Full production (6+ people)", desc: "Director, DP, crew, styling, HMU, PA's", mult: [1.4, 1.6] },
  { id: "unsure", label: "Recommend for me", desc: "We'll suggest the right team", mult: [1, 1] },
];

const LOCATIONS = [
  { id: "studio", label: "Studio", mult: [1, 1] },
  { id: "single", label: "1 on-location spot", mult: [1.1, 1.15] },
  { id: "multi", label: "Multiple locations", mult: [1.25, 1.4] },
  { id: "travel", label: "Requires travel", mult: [1.4, 1.6] },
];

const POST = [
  { id: "basic", label: "Basic editing & color correction", mult: [1, 1] },
  { id: "standard", label: "Retouching + video editing", mult: [1.15, 1.2] },
  { id: "premium", label: "Heavy retouching, motion graphics, VFX", mult: [1.3, 1.5] },
];

const STEPS = [
  { key: "content", title: "Content Type", q: "What type of content do you need?" },
  { key: "deliverables", title: "Deliverables", q: "What are you expecting to receive?" },
  { key: "days", title: "Shoot Duration", q: "How many shoot days do you anticipate?" },
  { key: "crew", title: "Crew Size", q: "How large of a production crew?" },
  { key: "location", title: "Location", q: "Where will we be shooting?" },
  { key: "post", title: "Post-Production", q: "What level of post-production do you need?" },
];

const $ = n => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n || 0);

// ─── COMPONENTS ─────────────────────────────────────────

function OptionBtn({ selected, onClick, children, desc }) {
  return <button onClick={onClick}
    className={`w-full text-left px-5 py-4 rounded-2xl transition-all duration-200 border group ${selected
      ? "bg-purple-500/15 border-purple-400/30 shadow-lg shadow-purple-500/5"
      : "border-white/[0.06] hover:border-white/15 hover:bg-white/[0.02]"}`}>
    <span className={`text-sm font-medium transition-colors ${selected ? "text-purple-300" : "text-white/50 group-hover:text-white/70"}`}>{children}</span>
    {desc && <span className={`block text-xs mt-0.5 transition-colors ${selected ? "text-purple-300/50" : "text-white/20"}`}>{desc}</span>}
  </button>;
}

function StepIndicator({ steps, current, answers }) {
  return <div className="flex gap-1.5 mb-2">
    {steps.map((s, i) => {
      const done = answers[s.key] !== undefined;
      const active = i === current;
      return <div key={s.key} className="flex-1">
        <div className={`h-1 rounded-full transition-all duration-500 ${done ? "bg-purple-500" : active ? "bg-purple-500/40" : "bg-white/[0.06]"}`} />
      </div>;
    })}
  </div>;
}

function EstimateCard({ low, high, answers }) {
  const content = CONTENT_TYPES.find(c => c.id === answers.content);
  const deliverableTypes = answers.deliverablesTypes || [];
  const photoQty = PHOTO_QTY.find(p => p.id === answers.photoQty) || PHOTO_QTY[0];
  const days = SHOOT_DAYS.find(d => d.id === answers.days);
  const crew = CREW_SIZE.find(c => c.id === answers.crew);
  const loc = LOCATIONS.find(l => l.id === answers.location);
  const post = POST.find(p => p.id === answers.post);
  const mid = Math.round((low + high) / 2);

  return <div className="space-y-6">
    {/* Big number */}
    <div className="text-center py-8">
      <p className="text-white/25 text-xs uppercase tracking-widest mb-3 font-medium" style={{ fontFamily: "'Outfit', sans-serif" }}>Your Estimated Investment</p>
      <div className="flex items-baseline justify-center gap-3">
        <span className="text-4xl sm:text-5xl font-bold text-purple-400" style={{ fontFamily: "'Outfit', sans-serif" }}>{$(low)}</span>
        <span className="text-white/20 text-xl">—</span>
        <span className="text-4xl sm:text-5xl font-bold text-purple-400" style={{ fontFamily: "'Outfit', sans-serif" }}>{$(high)}</span>
      </div>
      <p className="text-white/15 text-xs mt-3">Based on your selections. Final pricing confirmed after consultation.</p>
    </div>

    {/* Breakdown */}
    <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-5">
      <h4 className="text-white/30 text-[10px] uppercase tracking-widest mb-4 font-semibold">Your Production Summary</h4>
      <div className="space-y-3">
        {[
          { label: "Content", value: content?.label },
          { label: "Deliverables", value: (() => {
            if (deliverableTypes.includes("not_sure") || deliverableTypes.length === 0) return "Not sure yet";
            if (deliverableTypes.includes("photo_video")) return "Photo + Video (bundle)";
            const parts = [];
            if (deliverableTypes.includes("photo")) parts.push(`Photo: ${photoQty.label}`);
            if (deliverableTypes.includes("video_short")) parts.push("Video: 1–2 short-form");
            if (deliverableTypes.includes("video_long")) parts.push("Video: 1 long-form");
            return parts.join(" • ");
          })() },
          { label: "Duration", value: days?.label },
          { label: "Crew", value: crew?.label },
          { label: "Location", value: loc?.label },
          { label: "Post-Production", value: post?.label },
        ].map(r => <div key={r.label} className="flex justify-between items-center">
          <span className="text-white/25 text-xs uppercase tracking-wider">{r.label}</span>
          <span className="text-white/60 text-sm">{r.value}</span>
        </div>)}
      </div>
    </div>

    {/* What's included */}
    <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-5">
      <h4 className="text-white/30 text-[10px] uppercase tracking-widest mb-3 font-semibold">What's Typically Included</h4>
      <div className="grid grid-cols-2 gap-2">
        {["Pre-production planning", "Creative direction", "Professional crew", "Equipment & gear",
          "Location coordination", "Post-production editing", "Color grading", "Final delivery & revisions"].map(item =>
          <div key={item} className="flex items-center gap-2">
            <span className="text-purple-400 text-xs">✓</span>
            <span className="text-white/40 text-xs">{item}</span>
          </div>)}
      </div>
    </div>

    {/* Contact Form */}
    <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-5">
      <h4 className="text-white/30 text-[10px] uppercase tracking-widest mb-1 font-semibold">Ready to get started?</h4>
      <p className="text-white/20 text-xs mb-4">Enter your info and we'll reach out to discuss your project.</p>
      <ContactForm low={low} high={high} answers={answers} content={content} days={days} crew={crew} loc={loc} post={post} />
    </div>
  </div>;
}

function ContactForm({ low, high, answers, content, days, crew, loc, post }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  // Map pricing estimator content type to Zoho Radio2 values
  const contentTypeMap = {
    product: "Product Photography",
    lifestyle: "Lifestyle Photo or Video",
    campaign: "Brand Campaign Content",
    ugc: "UGC-Style / Organic Social Ads",
    bts: "Behind-The-Scenes or Process Content",
    creative: "Creative Direction",
    full: "Multiple / Full Campaign",
  };

  // Map estimate range to Zoho Radio (budget) values
  const getBudgetRange = (lo, hi) => {
    const mid = (lo + hi) / 2;
    if (mid < 5000) return "Less than $5K";
    if (mid < 10000) return "$5K-$10K";
    if (mid < 25000) return "$10K\u2013$25K";
    if (mid < 50000) return "$25K\u2013$50K";
    return "$50K+";
  };

  const submit = async () => {
    if (!firstName.trim() || !email.trim()) { setError("Please enter your name and email."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Please enter a valid email address."); return; }
    setError("");
    setSending(true);

    const deliverablesText = (() => {
        const types = answers.deliverablesTypes || [];
        if (types.includes("not_sure") || types.length === 0) return "Not sure yet";
        if (types.includes("photo_video")) return "Photo + Video (bundle)";

        const parts = [];
        if (types.includes("photo")) {
          const qty = PHOTO_QTY.find(p => p.id === answers.photoQty) || PHOTO_QTY[0];
          parts.push(`Photo: ${qty.label}`);
        }
        if (types.includes("video_short")) parts.push("Video: 1–2 short-form (15–60s)");
        if (types.includes("video_long")) parts.push("Video: 1 long-form (2–5 min)");
        return parts.join(" • ");
      })();

      const projectDescription = [
      `[PRICING ESTIMATOR SUBMISSION]`,
      `Estimated Range: ${$(low)} \u2014 ${$(high)}`,
      ``,
      `--- Selections ---`,
      `Content Type: ${content?.label || "\u2014"}`,
      `Deliverables: ${deliverablesText}`,
      `Shoot Duration: ${days?.label || "\u2014"}`,
      `Crew Size: ${crew?.label || "\u2014"}`,
      `Location: ${loc?.label || "\u2014"}`,
      `Post-Production: ${post?.label || "\u2014"}`,
      notes ? `\n--- Additional Notes ---\n${notes}` : "",
    ].filter(Boolean).join("\n");

    // Submit via hidden iframe to avoid CORS issues with Zoho
    try {
      const iframe = document.createElement("iframe");
      iframe.name = "zoho_submit_frame";
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const form = document.createElement("form");
      form.method = "POST";
      form.action = "https://forms.zohopublic.com/hello542/form/PricingEstimateRequest/formperma/zBC0lSguq-0gukeAbEjpYIGBinXftFS1ptkUNh3NuEw/htmlRecords/submit";
      form.target = "zoho_submit_frame";

            const fields = {
        // Match the Zoho field *names* from your embed (index.html)
        "Name_First": firstName.trim(),
        "Name_Last": (lastName.trim() || " "),
        "Email": email.trim(),

        "SingleLine": (company.trim() || ""),                 // Company
        "SingleLine1": (content?.label || ""),                // Content Type
        "SingleLine2": deliverablesText,                       // Deliverables
        "SingleLine3": (days?.label || ""),                   // Shoot Duration
        "SingleLine5": (crew?.label || ""),                   // Crew Size
        "SingleLine4": (loc?.label || ""),                    // Location
        "SingleLine6": (post?.label || ""),                   // Post Production
        "SingleLine7": `${$(low)} — ${$(high)}`,              // Estimate Range
        "MultiLine": (notes || ""),                           // Notes
        "SingleLine8": "Pricing Estimator",                   // Lead Source
      };

      Object.entries(fields).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();

      // Clean up and show success after brief delay
      setTimeout(() => {
        document.body.removeChild(form);
        document.body.removeChild(iframe);
        setSent(true);
        setSending(false);
      }, 2000);
    } catch (e) {
      setError("Connection error. Please try again or email us directly at hello@purplespideragency.com");
      setSending(false);
    }
  };

  if (sent) return <div className="text-center py-6">
    <div className="text-3xl mb-3">✓</div>
    <h3 className="text-white text-lg font-semibold mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>We've Got Your Info</h3>
    <p className="text-white/30 text-sm">We'll be in touch within 24 hours to discuss your project. Check your email for a confirmation.</p>
  </div>;

  return <div className="space-y-3">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className="text-white/20 text-[10px] uppercase tracking-widest block mb-1">First Name *</label>
        <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name"
          className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-all placeholder:text-white/15" />
      </div>
      <div>
        <label className="text-white/20 text-[10px] uppercase tracking-widest block mb-1">Last Name</label>
        <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name"
          className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-all placeholder:text-white/15" />
      </div>
    </div>
    <div>
      <label className="text-white/20 text-[10px] uppercase tracking-widest block mb-1">Email *</label>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com"
        className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-all placeholder:text-white/15" />
    </div>
    <div>
      <label className="text-white/20 text-[10px] uppercase tracking-widest block mb-1">Company / Brand</label>
      <input type="text" value={company} onChange={e => setCompany(e.target.value)} placeholder="Your brand or company name"
        className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-all placeholder:text-white/15" />
    </div>
    <div>
      <label className="text-white/20 text-[10px] uppercase tracking-widest block mb-1">Anything else we should know?</label>
      <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Tell us about your vision, timeline, or any specifics..."
        className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-all placeholder:text-white/15 resize-none h-20" />
    </div>
    {error && <p className="text-red-400 text-xs">{error}</p>}
    <button onClick={submit} disabled={sending}
      className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-lg ${sending ? "bg-purple-500/50 text-white/50 cursor-wait" : "bg-purple-500 hover:bg-purple-400 text-white shadow-purple-500/20 hover:shadow-purple-500/30 hover:-translate-y-0.5"}`}
      style={{ fontFamily: "'Outfit', sans-serif" }}>
      {sending ? "Sending..." : "Send My Estimate & Get in Touch"}
    </button>
    <p className="text-white/10 text-[10px] text-center">No commitment — we'll reach out to discuss your project.</p>
  </div>;
}

// ─── MAIN APP ───────────────────────────────────────────

export default function App() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showEstimate, setShowEstimate] = useState(false);

  const select = (key, val) => {
    const next = { ...answers, [key]: val };
    setAnswers(next);
    // Auto-advance after short delay
    setTimeout(() => {
      if (step < STEPS.length - 1) {
        setStep(step + 1);
      } else {
        setShowEstimate(true);
      }
    }, 300);
  };

  // Calculate estimate
  const calcRange = () => {
    const content = CONTENT_TYPES.find(c => c.id === answers.content);
    if (!content) return [0, 0];
    let lo = content.base[0], hi = content.base[1];

    // Deliverables (multi-select). We add incremental cost by summing (mult - 1).
    const types = answers.deliverablesTypes || [];
    let dLo = 1, dHi = 1;

    // If the bundle is selected, use its multiplier and ignore individual types
    if (types.includes("photo_video")) {
      dLo = PHOTO_VIDEO_BUNDLE.mult[0];
      dHi = PHOTO_VIDEO_BUNDLE.mult[1];
    } else if (types.includes("not_sure")) {
      dLo = 1; dHi = 1;
    } else {
      const add = (m) => { dLo += (m[0] - 1); dHi += (m[1] - 1); };

      if (types.includes("photo")) {
        const qty = PHOTO_QTY.find(p => p.id === answers.photoQty) || PHOTO_QTY[0];
        add(qty.mult);
      }
      if (types.includes("video_short")) add(VIDEO_SHORT.mult);
      if (types.includes("video_long")) add(VIDEO_LONG.mult);
    }

    const mults = [
      [dLo, dHi],
      SHOOT_DAYS.find(d => d.id === answers.days)?.mult,
      CREW_SIZE.find(c => c.id === answers.crew)?.mult,
      LOCATIONS.find(l => l.id === answers.location)?.mult,
      POST.find(p => p.id === answers.post)?.mult,
    ];

    mults.forEach(m => { if (m) { lo *= m[0]; hi *= m[1]; } });

    // Round to nice numbers
    lo = Math.round(lo / 250) * 250;
    hi = Math.round(hi / 250) * 250;
    return [lo, hi];
  };

  const [lo, hi] = calcRange();
  const currentStep = STEPS[step];

  const getOptions = () => {
    switch (currentStep?.key) {
      case "content": return CONTENT_TYPES.map(c => ({ id: c.id, label: `${c.icon}  ${c.label}` }));
      case "deliverables": return DELIVERABLE_TYPES.map(d => ({ id: d.id, label: d.label })); case "days": return SHOOT_DAYS.map(d => ({ id: d.id, label: d.label }));
      case "crew": return CREW_SIZE.map(c => ({ id: c.id, label: c.label, desc: c.desc }));
      case "location": return LOCATIONS.map(l => ({ id: l.id, label: l.label }));
      case "post": return POST.map(p => ({ id: p.id, label: p.label }));
      default: return [];
    }
  };

  const hasCurrentAnswer = (() => {
    if (currentStep?.key === "deliverables") {
      return (answers.deliverablesTypes && answers.deliverablesTypes.length > 0) || false;
    }
    return Boolean(answers[currentStep?.key]);
  })();

  const reset = () => { setStep(0); setAnswers({}); setShowEstimate(false); };

  return <div className="min-h-screen bg-neutral-950 text-white" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div className="absolute -top-1/3 -right-1/4 w-[800px] h-[800px] rounded-full opacity-[0.04]" style={{ background: "radial-gradient(circle, #a855f7 0%, transparent 60%)" }} />
      <div className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] rounded-full opacity-[0.03]" style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 60%)" }} />
    </div>

    <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/20 flex items-center justify-center">
            <span className="text-purple-400 text-sm font-bold">PS</span>
          </div>
          <span className="font-semibold text-white/80 tracking-tight text-lg" style={{ fontFamily: "'Outfit', sans-serif" }}>Purple Spider Agency</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>
          {showEstimate ? "Your Production Estimate" : "What Will Your Production Cost?"}
        </h1>
        <p className="text-white/30 text-sm max-w-md mx-auto">
          {showEstimate ? "Here's a ballpark based on your selections." : "Answer a few quick questions and we'll give you a ballpark range in under a minute."}
        </p>
      </div>

      {/* Progress */}
      {!showEstimate && <div className="mb-8">
        <StepIndicator steps={STEPS} current={step} answers={answers} />
        <div className="flex justify-between mt-1.5">
          <span className="text-white/15 text-[9px] uppercase tracking-widest">Step {step + 1} of {STEPS.length}</span>
          <span className="text-white/15 text-[9px] uppercase tracking-widest">{currentStep?.title}</span>
        </div>
      </div>}

      {/* Step Content */}
      {!showEstimate && <div>
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-3xl p-6 sm:p-8">
          <h2 className="text-white text-lg font-semibold mb-5" style={{ fontFamily: "'Outfit', sans-serif" }}>{currentStep?.q}</h2>
          <div className="space-y-2">
            {currentStep?.key === "deliverables" ? (
              <div className="space-y-2">
                <div className="text-xs text-white/40 mb-1">Select all that apply.</div>

                {/* Deliverable type multi-select */}
                {DELIVERABLE_TYPES.map(opt => {
                  const selected = (answers.deliverablesTypes || []).includes(opt.id);
                  return (
                    <OptionBtn
                      key={opt.id}
                      selected={selected}
                      onClick={() => {
                        // Exclusive options
                        if (opt.id === "not_sure") {
                          setAnswers({ ...answers, deliverablesTypes: ["not_sure"], photoQty: undefined });
                          return;
                        }
                        if (opt.id === "photo_video") {
                          setAnswers({ ...answers, deliverablesTypes: ["photo_video"], photoQty: PHOTO_QTY[0].id });
                          return;
                        }

                        const current = answers.deliverablesTypes || [];
                        const next = selected ? current.filter(x => x !== opt.id) : [...current.filter(x => x !== "not_sure").filter(x => x !== "photo_video"), opt.id];

                        const nextAnswers = { ...answers, deliverablesTypes: next };

                        // If photography selected, ensure a quantity is chosen
                        if (next.includes("photo") && !answers.photoQty) {
                          nextAnswers.photoQty = PHOTO_QTY[0].id;
                        }
                        // If photography removed, clear quantity
                        if (!next.includes("photo")) {
                          nextAnswers.photoQty = undefined;
                        }

                        setAnswers(nextAnswers);
                      }}
                    >
                      {opt.label}
                    </OptionBtn>
                  );
                })}

                {/* Conditional photo quantity */}
                {(answers.deliverablesTypes || []).includes("photo") && (
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <div className="text-xs text-white/40 mb-2">How many final images?</div>
                    <div className="space-y-2">
                      {PHOTO_QTY.map(q => (
                        <OptionBtn
                          key={q.id}
                          selected={answers.photoQty === q.id}
                          onClick={() => setAnswers({ ...answers, photoQty: q.id })}
                        >
                          {q.label}
                        </OptionBtn>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              getOptions().map(opt => (
                <OptionBtn
                  key={opt.id}
                  selected={answers[currentStep?.key] === opt.id}
                  onClick={() => select(currentStep?.key, opt.id)}
                  desc={opt.desc}
                >
                  {opt.label}
                </OptionBtn>
              ))
            )}</div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-5">
          <button onClick={() => step > 0 && setStep(step - 1)} className={`text-xs transition-colors ${step > 0 ? "text-white/30 hover:text-white/60" : "text-transparent pointer-events-none"}`}>
            ← Back
          </button>
          {hasCurrentAnswer && step < STEPS.length - 1 && <button onClick={() => setStep(step + 1)}
            className="text-xs text-purple-400/60 hover:text-purple-400 transition-colors">
            Next →
          </button>}
        </div>

        {/* Running estimate preview */}
        {lo > 0 && <div className="mt-6 text-center">
          <span className="text-white/10 text-xs">Running estimate: </span>
          <span className="text-purple-400/40 text-xs font-mono">{$(lo)} — {$(hi)}</span>
        </div>}
      </div>}

      {/* Estimate Result */}
      {showEstimate && <div>
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-3xl p-6 sm:p-8">
          <EstimateCard low={lo} high={hi} answers={answers} />
        </div>
        <div className="mt-5 text-center">
          <button onClick={reset} className="text-xs text-white/15 hover:text-white/40 transition-colors">Start over</button>
        </div>
      </div>}
    </div>
  </div>;
}
