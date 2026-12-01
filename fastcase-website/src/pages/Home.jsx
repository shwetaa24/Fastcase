import { Link } from 'react-router-dom';
import {
  ArrowRight, Briefcase, Scale, Lock, CheckCircle2, ShieldCheck, Languages, FileText,
} from 'lucide-react';
import { appLinks } from '../data/site';

/* ─── Product card used in the hero ─────────────────────────────────── */
function ProductCard({ variant, eyebrow, title, desc, points, primary, secondary }) {
  const isConsumer = variant === 'consumer';
  const Icon = isConsumer ? Scale : Briefcase;
  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_32px_-12px_rgba(1,59,54,0.2)] hover:border-[#059669]/40 transition-all duration-200">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isConsumer ? 'bg-[#059669] text-white' : 'bg-[#013B36] text-[#34D399]'}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#059669]">{eyebrow}</p>
          <h2 className="font-heading font-[800] text-lg sm:text-xl text-slate-900 leading-tight">{title}</h2>
        </div>
      </div>
      <p className="text-[13.5px] text-slate-600 leading-relaxed mb-3.5">{desc}</p>
      <ul className="space-y-1.5 mb-5">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2 text-[13px] text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-[#059669] mt-0.5 flex-shrink-0" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2">
        {primary.href ? (
          <a href={primary.href} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#013B36] hover:bg-[#024E47] text-white text-[13px] font-bold transition">
            {primary.label} <ArrowRight className="w-4 h-4 text-[#34D399]" />
          </a>
        ) : (
          <Link to={primary.to} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#013B36] hover:bg-[#024E47] text-white text-[13px] font-bold transition">
            {primary.label} <ArrowRight className="w-4 h-4 text-[#34D399]" />
          </Link>
        )}
        {secondary.href ? (
          <a href={secondary.href} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:border-[#059669]/50 text-[13px] font-semibold transition">
            {secondary.icon} {secondary.label}
          </a>
        ) : (
          <Link to={secondary.to} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:border-[#059669]/50 text-[13px] font-semibold transition">
            {secondary.icon} {secondary.label}
          </Link>
        )}
      </div>
    </div>
  );
}

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Secure by design',
    desc: 'Role-based access, isolated firm workspaces and encrypted daily backups.',
  },
  {
    icon: Languages,
    title: 'Built for Indian languages',
    desc: 'Advocate ERP in English, Marathi, Hindi & Gujarati. Citizen applications in Marathi.',
  },
  {
    icon: FileText,
    title: 'Built around Indian law',
    desc: 'Ready for Indian courts & offices — aligned with BNS, BNSS and BSA, 2023.',
  },
];

export default function Home() {
  return (
    <div className="bg-[#F8FAFC]">

      {/* ── COMPACT HERO + 2 CORE PRODUCTS ───────────────────────────────── */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[960px] h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(52,211,153,0.14),rgba(1,59,54,0.04)_45%,transparent_75%)]" />
        </div>

        <div className="section-container relative pt-10 pb-12 sm:pt-14 sm:pb-14">
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#065F46]">
              Legal technology for India
            </span>
            <h1 className="mt-4 font-heading font-[900] text-[30px] sm:text-4xl lg:text-[46px] leading-[1.1] tracking-tight text-slate-900">
              Software for advocates.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#013B36] via-[#059669] to-[#10B981] dark:from-[#34D399] dark:via-[#10B981] dark:to-[#6EE7B7]">
                Legal help for every citizen.
              </span>
            </h1>
            <p className="mt-3.5 text-[14.5px] sm:text-[15.5px] text-slate-600 leading-relaxed">
              One secure platform — an <strong className="font-semibold text-slate-800">Advocate ERP</strong> to run your practice,
              and a <strong className="font-semibold text-slate-800">Consumer Portal</strong> for everyday complaints and applications.
            </p>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 max-w-4xl mx-auto">
            <ProductCard
              variant="erp"
              eyebrow="For advocates & law firms"
              title="Advocate ERP"
              desc="Complete practice management for Indian advocates, chambers and law firms."
              points={[
                'Clients, cases, hearings and cause lists in one workspace',
                'Smart drafting, legal research and order analyzer',
                'Team roles, tasks and limitation tracking',
              ]}
              primary={{ to: '/advocate-erp', label: 'Explore Advocate ERP' }}
              secondary={{ href: appLinks.advocateLogin(), label: 'Advocate Login', icon: <Lock className="w-3.5 h-3.5 text-slate-400" /> }}
            />
            <ProductCard
              variant="consumer"
              eyebrow="For citizens & consumers"
              title="Consumer Portal"
              desc="Legal guidance and ready-to-submit A4 applications for everyday problems."
              points={[
                'Free legal guidance for police, bank fraud, consumer & land issues',
                'Editable, print-ready A4 PDF applications for ₹30',
                'Property legal check & saved document vault',
              ]}
              primary={{ href: appLinks.consumerPortal(), label: 'Open Consumer Portal' }}
              secondary={{ to: '/consumer-portal', label: 'Learn more' }}
            />
          </div>
        </div>
      </section>

      {/* ── CORE VALUE STRIP (3 ESSENTIALS ONLY) ─────────────────────────── */}
      <section className="py-10 sm:py-12 bg-[#F8FAFC] border-b border-slate-200">
        <div className="section-container max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-[700] text-[14.5px] text-slate-900">{title}</h3>
                <p className="mt-1 text-[13px] text-slate-600 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── COMPACT CTA STRIP ────────────────────────────────────────────── */}
      <section
        className="py-10 sm:py-12 text-white"
        style={{ background: 'linear-gradient(160deg, #021F1B 0%, #03362E 60%, #05483D 100%)' }}
      >
        <div className="section-container max-w-5xl flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="font-heading font-[800] text-xl sm:text-2xl !text-white tracking-tight">
              Get started with Fastcase today.
            </h2>
            <p className="mt-1 text-[13.5px] text-white/75">
              Register your chamber in minutes or open the Citizen Desk right away.{' '}
              <Link to="/pricing" className="text-[#6EE7B7] font-semibold hover:underline">View pricing</Link>
              {' · '}
              <Link to="/faq" className="text-[#6EE7B7] font-semibold hover:underline">FAQ</Link>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 flex-shrink-0">
            <a
              href={appLinks.advocateRegister()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#34D399] hover:bg-[#6EE7B7] text-[#013B36] text-[13px] font-extrabold transition"
            >
              Register Chamber <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={appLinks.consumerPortal()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 text-white text-[13px] font-semibold hover:bg-white/10 transition"
            >
              Open Citizen Portal
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
