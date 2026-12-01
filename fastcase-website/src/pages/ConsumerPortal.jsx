import { useMemo, useState } from 'react';
import {
  ArrowRight, Scale, CheckCircle2, Phone, Building, LogIn,
  Lightbulb, FileSignature, FolderCheck, Landmark,
} from 'lucide-react';
import { appLinks, consumerCategories } from '../data/site';

const coreTools = [
  {
    icon: Lightbulb,
    name: 'Problem & Legal Remedy',
    tag: 'Free',
    points: [
      'Your legal rights, time limits & right authority to approach',
      'Step-by-step actions, required documents & emergency helplines',
    ],
  },
  {
    icon: FileSignature,
    name: 'Application Generator',
    tag: '₹30 / PDF',
    points: [
      'Formal Marathi complaint or application addressed to the right office',
      'Edit any word or line directly and download a print-ready A4 PDF',
    ],
  },
  {
    icon: FolderCheck,
    name: 'My Applications',
    tag: 'Cloud saved',
    points: [
      'All generated applications saved securely in your account',
      'Re-open, print or download again anytime using your mobile number',
    ],
  },
  {
    icon: Landmark,
    name: 'Property Legal Check',
    tag: 'Before buying',
    points: [
      '7/12 extract, mutation (ferfar) & pending eCourts dispute check',
      'Cross-check Sale Deed / Index II and download a verification report',
    ],
  },
];

export default function ConsumerPortal() {
  const groups = useMemo(() => ['All', ...Array.from(new Set(consumerCategories.map((c) => c.group)))], []);
  const [group, setGroup] = useState('All');
  const visible = group === 'All' ? consumerCategories : consumerCategories.filter((c) => c.group === group);

  return (
    <div className="bg-[#F8FAFC]">
      {/* ── COMPACT HERO ── */}
      <section className="text-white" style={{ background: 'linear-gradient(160deg, #021F1B 0%, #03362E 55%, #05483D 100%)' }}>
        <div className="section-container py-10 sm:py-14 max-w-4xl text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6EE7B7]">
            <Scale className="w-3.5 h-3.5" /> Consumer Portal · Citizen Desk
          </span>
          <h1 className="mt-4 font-heading font-[900] text-[28px] sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight !text-white">
            Legal guidance and ready applications for everyday problems.
          </h1>
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-white/80 leading-relaxed max-w-2xl mx-auto">
            Understand your legal rights for free, then generate an editable, print-ready Marathi A4 complaint or application for ₹30.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href={appLinks.consumerPortal()} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#34D399] hover:bg-[#6EE7B7] text-[#013B36] text-sm font-extrabold transition">
              Open Consumer Portal <ArrowRight className="w-4 h-4" />
            </a>
            <a href={appLinks.consumerLogin()} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition">
              <LogIn className="w-4 h-4" /> Sign in / Register
            </a>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[12.5px] text-white/75">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> Free legal guidance</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> ₹30 per A4 PDF</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> Marathi · Maharashtra format</span>
          </div>
        </div>
      </section>

      {/* ── 4 CORE TOOLS ── */}
      <section className="py-10 sm:py-12">
        <div className="section-container max-w-5xl">
          <h2 className="font-heading font-[800] text-xl sm:text-2xl text-slate-900 mb-5">
            What you can do inside the portal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coreTools.map(({ icon: Icon, name, tag, points }) => (
              <div key={name} className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-heading font-[800] text-[16px] text-slate-900">{name}</h3>
                  </div>
                  <span className="text-[10.5px] font-bold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    {tag}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[13px] text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] mt-0.5 flex-shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROBLEMS COVERED (COMPACT FILTERABLE LIST) ── */}
      <section className="py-10 sm:py-12 bg-white border-t border-slate-200">
        <div className="section-container max-w-5xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="font-heading font-[800] text-xl sm:text-2xl text-slate-900">
                13 legal problems covered
              </h2>
              <p className="text-[13px] text-slate-600 mt-0.5">
                Each includes free guidance, the exact authority to approach, and a ready A4 application.
              </p>
            </div>
            <a href={appLinks.consumerPortal()} className="text-[13px] font-bold text-[#059669] hover:underline inline-flex items-center gap-1 flex-shrink-0">
              Generate application <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-2 mb-4" role="tablist" aria-label="Filter problems">
            {groups.map((g) => (
              <button
                key={g}
                role="tab"
                aria-selected={group === g}
                onClick={() => setGroup(g)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap border transition cursor-pointer ${
                  group === g ? 'bg-[#013B36] text-white border-[#013B36]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#059669]/50'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visible.map(({ id, icon: Icon, title, authority, helpline }) => (
              <div key={id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading font-[700] text-[13.5px] text-slate-900 leading-snug">{title}</h3>
                </div>
                <div className="pt-2 border-t border-slate-200/80 space-y-1 text-[12px] text-slate-600">
                  <p className="flex items-start gap-1.5">
                    <Building className="w-3.5 h-3.5 mt-0.5 text-slate-400 flex-shrink-0" />
                    <span className="font-medium text-slate-700">{authority}</span>
                  </p>
                  {helpline && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      Helpline: <span className="font-bold text-slate-900">{helpline}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-[12px] text-slate-500 text-center">
            Note: Fastcase provides general legal information and document formats, not legal advice. For emergencies call <strong>112</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
