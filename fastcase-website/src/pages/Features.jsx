import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Scale, CheckCircle2 } from 'lucide-react';
import { appLinks, erpModuleGroups, consumerTools, consumerCategories } from '../data/site';

const tabs = [
  { id: 'erp', label: 'Advocate ERP', icon: Briefcase },
  { id: 'consumer', label: 'Consumer Portal', icon: Scale },
];

export default function Features() {
  const location = useLocation();
  const navigate = useNavigate();
  const initial = location.hash === '#consumer' ? 'consumer' : 'erp';
  const [active, setActive] = useState(initial);

  useEffect(() => {
    setActive(location.hash === '#consumer' ? 'consumer' : 'erp');
  }, [location.hash]);

  const select = (id) => {
    setActive(id);
    navigate({ hash: id }, { replace: true });
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[65vh]">
      {/* Compact Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="section-container py-10 sm:py-12 text-center max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#059669]">Features</p>
          <h1 className="mt-2 font-heading font-[900] text-[28px] sm:text-4xl leading-tight tracking-tight text-slate-900">
            Core capabilities of Fastcase
          </h1>

          {/* Product Switcher */}
          <div role="tablist" aria-label="Products" className="mt-6 inline-grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 w-full max-w-md">
            {tabs.map(({ id, label, icon: Icon }) => {
              const isActive = active === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => select(id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-[13.5px] font-bold transition-all cursor-pointer ${
                    isActive ? 'bg-white text-slate-900 shadow-xs border border-slate-200' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#059669]' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="section-container max-w-5xl" role="tabpanel">
          {active === 'erp' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {erpModuleGroups.map((g) => (
                  <div key={g.id} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                    <h2 className="font-heading font-[800] text-lg text-slate-900">{g.title}</h2>
                    <p className="mt-1 text-[13px] text-slate-600">{g.summary}</p>
                    <ul className="mt-4 space-y-2">
                      {g.modules.map(({ name, desc }) => (
                        <li key={name} className="flex items-start gap-2 text-[13px]">
                          <CheckCircle2 className="w-4 h-4 text-[#059669] mt-0.5 flex-shrink-0" />
                          <span>
                            <strong className="font-semibold text-slate-900">{name}:</strong>{' '}
                            <span className="text-slate-600">{desc}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a href={appLinks.advocateLogin()} className="btn-primary text-sm">
                  Advocate Login <ArrowRight className="w-4 h-4" />
                </a>
                <a href={appLinks.advocateRegister()} className="btn-secondary text-sm">
                  Register your chamber
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {consumerTools.map(({ icon: Icon, name, tag, desc }) => (
                  <div key={name} className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h2 className="font-heading font-[800] text-[16px] text-slate-900">{name}</h2>
                      </div>
                      <span className="text-[10.5px] font-bold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                        {tag}
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-600 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="font-heading font-[800] text-[15px] text-slate-900 mb-3">
                  13 legal issues supported (with authority & helpline)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {consumerCategories.map(({ id, title }) => (
                    <span key={id} className="text-[12.5px] font-medium text-slate-700 bg-[#F8FAFC] border border-slate-200 px-3 py-1.5 rounded-lg">
                      {title}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a href={appLinks.consumerPortal()} className="btn-primary text-sm">
                  Open Consumer Portal <ArrowRight className="w-4 h-4" />
                </a>
                <Link to="/consumer-portal" className="btn-secondary text-sm">
                  See portal details
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
