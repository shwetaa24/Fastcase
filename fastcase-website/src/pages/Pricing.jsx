import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Scale, CheckCircle2, Lock } from 'lucide-react';
import { appLinks } from '../data/site';

export default function Pricing() {
  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-white border-b border-slate-200">
        <div className="section-container py-10 sm:py-12 text-center max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#059669]">Pricing</p>
          <h1 className="mt-2 font-heading font-[900] text-[28px] sm:text-4xl leading-tight tracking-tight text-slate-900">
            Simple, transparent pricing
          </h1>
          <p className="mt-2.5 text-[14.5px] text-slate-600">
            Flexible plans by chamber size for Advocate ERP, and pay-per-document pricing on the Consumer Portal.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="section-container max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Advocate ERP */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#013B36] text-[#34D399] flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#059669]">For advocates & law firms</p>
                <h2 className="font-heading font-[800] text-lg text-slate-900">Advocate ERP</h2>
              </div>
            </div>

            <div className="mt-4 pb-4 border-b border-slate-100">
              <p className="font-heading font-[900] text-2xl text-slate-900">14-Day Free Trial</p>
              <p className="mt-1 text-[13px] text-slate-600">
                Followed by affordable chamber plans based on team size and modules.
              </p>
            </div>

            <ul className="mt-4 mb-6 space-y-2">
              {[
                'Clients CRM, cases, hearings & cause lists',
                'Draft workspace, templates & court order analyzer',
                'Legal research, case laws & Bare Acts',
                'Team roles, tasks & limitation alerts',
              ].map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13.5px] text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] mt-0.5 flex-shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-wrap gap-2">
              <a href={appLinks.advocateRegister()} className="btn-primary text-sm">
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </a>
              <Link to="/contact" className="btn-secondary text-sm">
                Request Quote
              </Link>
              <a href={appLinks.advocateLogin()} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#013B36] px-2 py-2">
                <Lock className="w-3.5 h-3.5" /> Login
              </a>
            </div>
          </div>

          {/* Consumer Portal */}
          <div className="bg-white rounded-2xl border-2 border-[#059669]/40 p-6 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#059669] text-white flex items-center justify-center flex-shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#059669]">For citizens & consumers</p>
                <h2 className="font-heading font-[800] text-lg text-slate-900">Consumer Portal</h2>
              </div>
            </div>

            <div className="mt-4 pb-4 border-b border-slate-100 flex items-baseline gap-4">
              <div>
                <span className="font-heading font-[900] text-2xl text-slate-900">Free</span>
                <span className="ml-1.5 text-[12.5px] text-slate-600">legal guidance</span>
              </div>
              <span className="text-slate-300">·</span>
              <div>
                <span className="font-heading font-[900] text-2xl text-[#059669]">₹30</span>
                <span className="ml-1.5 text-[12.5px] text-slate-600">per A4 PDF</span>
              </div>
            </div>

            <ul className="mt-4 mb-6 space-y-2">
              {[
                'Free guidance on rights, time limits & where to file',
                'Ready Marathi application for 13 everyday legal issues',
                'Preview & edit any word or line before downloading',
                'Instant UPI payment & saved document history',
              ].map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13.5px] text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] mt-0.5 flex-shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-wrap gap-2">
              <a href={appLinks.consumerPortal()} className="btn-primary text-sm">
                Open Consumer Portal <ArrowRight className="w-4 h-4" />
              </a>
              <Link to="/consumer-portal" className="btn-secondary text-sm">
                Details
              </Link>
            </div>
          </div>
        </div>

        <p className="section-container max-w-4xl mt-6 text-center text-[12.5px] text-slate-500">
          Payments and refunds are governed by our{' '}
          <Link to="/refund-policy" className="font-semibold text-[#059669] hover:underline">Refund Policy</Link> and{' '}
          <Link to="/terms-of-service" className="font-semibold text-[#059669] hover:underline">Terms of Service</Link>.
        </p>
      </section>
    </div>
  );
}
