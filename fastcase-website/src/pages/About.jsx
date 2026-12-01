import { Scale, MapPin, CheckCircle, Building2, Phone, Mail } from 'lucide-react';

const team = [
  {
    initials: 'AP',
    name: 'Abhijit Patil',
    role: 'Founder',
    credentials: 'SEBI Registered Research Analyst · Member of ACFE (USA)',
    bio: 'Founded Fastcase to simplify legal case management and access to justice through practical software.',
  },
  {
    initials: 'BP',
    name: 'Bhupal Pujari',
    role: 'Director · SOSM Services Pvt Ltd',
    credentials: 'Business & Operational Strategy',
    bio: 'Leads strategic direction, operations, and organisational growth for SOSM Services Private Limited.',
  },
  {
    initials: 'P',
    name: 'Priyankka',
    role: 'Management Team',
    credentials: 'Operations & Growth',
    bio: 'Oversees strategic planning, service delivery, and product operations across the platform.',
  },
  {
    initials: 'SJ',
    name: 'Shweta Jadhav',
    role: 'DevOps Engineer',
    credentials: 'Cloud & Infrastructure',
    bio: 'Manages deployments, cloud reliability, and infrastructure uptime for the Fastcase platform.',
  },
];

export default function About() {
  return (
    <div className="bg-[#F8FAFC]">
      {/* ── COMPACT HEADER ── */}
      <section className="bg-white border-b border-slate-200">
        <div className="section-container py-10 sm:py-12 text-center max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#065F46]">
            <Scale className="w-3.5 h-3.5" /> About Fastcase
          </span>
          <h1 className="mt-3 font-heading font-[900] text-[28px] sm:text-4xl leading-tight tracking-tight text-slate-900">
            Practical legal software built in Maharashtra, for India.
          </h1>
          <p className="mt-3 text-[14.5px] text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Developed by <strong className="font-semibold text-slate-800">SOSM Services Private Limited</strong> in Kolhapur, Fastcase runs two focused products: the <strong>Advocate ERP</strong> for law practices and the <strong>Consumer Portal</strong> for citizens.
          </p>
        </div>
      </section>

      {/* ── LEADERSHIP TEAM ── */}
      <section className="py-10 sm:py-12">
        <div className="section-container max-w-5xl">
          <h2 className="font-heading font-[800] text-xl sm:text-2xl text-slate-900 mb-5">
            Team behind Fastcase
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {team.map((m) => (
              <div key={m.name} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#013B36] text-[#34D399] flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {m.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading font-[800] text-[14.5px] text-slate-900 truncate">{m.name}</p>
                    <p className="text-[11px] font-semibold text-[#059669] truncate">{m.role}</p>
                  </div>
                </div>
                <p className="text-[12.5px] text-slate-600 leading-relaxed flex-1">{m.bio}</p>
                <p className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] font-medium text-slate-500">
                  {m.credentials}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── VERIFIED COMPANY REGISTRATION ── */}
      <section className="pb-12 sm:pb-14">
        <div className="section-container max-w-5xl">
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-[#013B36] text-[#34D399] rounded-xl flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-[800] text-lg text-slate-900">SOSM Services Private Limited</h3>
                  <p className="text-xs text-slate-500">Incorporated under Companies Act, 2013 · MCA, India</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Verified Entity
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6 pt-5">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Registered Office</p>
                <div className="flex items-start gap-2 text-slate-700 text-[13.5px] leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#059669] flex-shrink-0 mt-0.5" />
                  <address className="not-italic">
                    B4/5, Omkar Plaza, Rajaram Road, Near ICICI Bank,<br />
                    E Ward, Shahupuri, Kolhapur – 416001, Maharashtra
                  </address>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-[13px] text-slate-700">
                  <a href="mailto:contact@fastcase.in" className="inline-flex items-center gap-1.5 font-semibold hover:text-[#059669]">
                    <Mail className="w-3.5 h-3.5 text-[#059669]" /> contact@fastcase.in
                  </a>
                  <a href="tel:+919405669420" className="inline-flex items-center gap-1.5 font-semibold hover:text-[#059669]">
                    <Phone className="w-3.5 h-3.5 text-[#059669]" /> +91 94056 69420
                  </a>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Statutory Details</p>
                <div className="space-y-1.5 text-[13px]">
                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">CIN</span>
                    <span className="font-mono font-semibold text-slate-800">U70200PN2024PTC236589</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">GSTIN</span>
                    <span className="font-mono font-semibold text-slate-800">27ABOCS9037R1Z6</span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-500">Jurisdiction</span>
                    <span className="font-semibold text-slate-800">Kolhapur & Bombay High Court</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
