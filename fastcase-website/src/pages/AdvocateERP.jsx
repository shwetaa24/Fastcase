import { Link } from 'react-router-dom';
import { ArrowRight, Lock, CheckCircle2, Briefcase } from 'lucide-react';
import { appLinks, erpModuleGroups } from '../data/site';

export default function AdvocateERP() {
  return (
    <div className="bg-[#F8FAFC]">
      {/* ── COMPACT HERO ── */}
      <section className="bg-white border-b border-slate-200">
        <div className="section-container py-10 sm:py-14 max-w-4xl text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#065F46]">
            <Briefcase className="w-3.5 h-3.5" /> Advocate ERP
          </span>
          <h1 className="mt-4 font-heading font-[900] text-[28px] sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-slate-900">
            Practice management built for Indian advocates.
          </h1>
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Manage clients, cases, hearings, drafting, legal research and your chamber team from one secure workspace — built for High Courts and District Courts.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href={appLinks.advocateLogin()} className="btn-primary text-sm">
              <Lock className="w-4 h-4" /> Advocate Login
            </a>
            <a href={appLinks.advocateRegister()} className="btn-secondary text-sm">
              Register your chamber <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[12.5px] text-slate-600">
            {['Independent advocates', 'Chambers', 'Law firms', 'English · मराठी · हिंदी · ગુજરાતી'].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CORE MODULES (4 CLEAN GROUPS) ── */}
      <section className="py-10 sm:py-14">
        <div className="section-container max-w-5xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#059669]">What is included</p>
              <h2 className="mt-1 font-heading font-[800] text-2xl sm:text-3xl tracking-tight text-slate-900">
                Four connected modules for your practice
              </h2>
            </div>
            <Link to="/pricing" className="text-[13px] font-semibold text-[#059669] hover:underline inline-flex items-center gap-1">
              View pricing <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {erpModuleGroups.map((g) => (
              <div key={g.id} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                <h3 className="font-heading font-[800] text-lg text-slate-900">{g.title}</h3>
                <p className="mt-1 text-[13px] text-slate-600">{g.summary}</p>
                <ul className="mt-4 space-y-2">
                  {g.modules.map(({ icon: Icon, name, desc }) => (
                    <li key={name} className="flex items-start gap-2.5 text-[13px]">
                      <span className="w-6 h-6 rounded-lg bg-[#013B36] text-[#34D399] flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <span className="font-semibold text-slate-900">{name}: </span>
                        <span className="text-slate-600">{desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
