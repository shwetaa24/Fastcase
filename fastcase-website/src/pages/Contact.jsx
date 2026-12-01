import { useState } from 'react';
import { MapPin, Mail, Clock, Send, CheckCircle, Phone, Building2 } from 'lucide-react';

const contactReasons = [
  'General Enquiry',
  'Advocate ERP Onboarding / Pricing',
  'Consumer Portal Support',
  'Subscription & Billing',
  'Data Privacy / Grievance',
  'Other',
];

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '2331143f-9c75-4def-8367-75e6f7890ec9';

    try {
      const formData = new FormData();
      formData.append('access_key', accessKey);
      formData.append('from_name', 'Fastcase Website Inquiry');
      formData.append('subject', `Fastcase Inquiry: ${form.subject || 'General'} from ${form.name}`);
      formData.append('name', form.name);
      formData.append('email', form.email);
      formData.append('phone', form.phone || 'N/A');
      formData.append('organization', form.organization || 'N/A');
      formData.append('message', form.message);
      formData.append('botcheck', '');

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.success) {
        setSubmitted(true);
      } else {
        setError(result?.message || `Submission failed (status ${response.status}). Please email contact@fastcase.in.`);
      }
    } catch {
      setError('Network error. Please try again or email us directly at contact@fastcase.in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* ── COMPACT HEADER ── */}
      <section className="bg-white border-b border-slate-200">
        <div className="section-container py-10 sm:py-12 text-center max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#059669]">Contact</p>
          <h1 className="mt-2 font-heading font-[900] text-[28px] sm:text-4xl leading-tight tracking-tight text-slate-900">
            Get in touch with Fastcase
          </h1>
          <p className="mt-2.5 text-[14.5px] text-slate-600">
            Questions about Advocate ERP onboarding, pricing, or Consumer Portal support? Reach out directly.
          </p>
        </div>
      </section>

      {/* ── CONTACT DETAILS + MESSAGE FORM ── */}
      <section className="py-10 sm:py-12">
        <div className="section-container max-w-5xl grid lg:grid-cols-12 gap-6 items-start">

          {/* Left: Single Clean Contact Card */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 bg-[#013B36] text-[#34D399] rounded-xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-[800] text-[15px] text-slate-900">SOSM Services Private Limited</h2>
                <p className="text-xs text-slate-500">Fastcase Headquarters</p>
              </div>
            </div>

            <div className="space-y-4 text-[13px]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#059669] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">Office Address</p>
                  <address className="not-italic text-slate-700 leading-relaxed mt-0.5">
                    B4/5, Omkar Plaza, Rajaram Road, Near ICICI Bank,<br />
                    E Ward, Shahupuri, Kolhapur – 416001, Maharashtra
                  </address>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#059669] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">Phone</p>
                  <a href="tel:+919405669420" className="font-semibold text-slate-900 hover:text-[#059669] block mt-0.5">
                    +91 94056 69420
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#059669] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">Working Hours</p>
                  <p className="text-slate-700 mt-0.5">Mon – Sat: 9:00 AM – 6:00 PM IST</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                <Mail className="w-4 h-4 text-[#059669] flex-shrink-0 mt-0.5" />
                <div className="w-full space-y-1.5">
                  <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">Direct Emails</p>
                  <div className="flex justify-between">
                    <span className="text-slate-500">General / Sales</span>
                    <a href="mailto:contact@fastcase.in" className="font-semibold text-slate-900 hover:text-[#059669]">contact@fastcase.in</a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Support</span>
                    <a href="mailto:support@fastcase.in" className="font-semibold text-slate-900 hover:text-[#059669]">support@fastcase.in</a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Grievance</span>
                    <a href="mailto:grievance@fastcase.in" className="font-semibold text-slate-900 hover:text-[#059669]">grievance@fastcase.in</a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Send Message Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-slate-200">
            {submitted ? (
              <div className="text-center py-10">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                  <CheckCircle className="w-7 h-7" />
                </div>
                <h2 className="font-heading font-[800] text-xl text-slate-900">Message Received</h2>
                <p className="text-slate-600 text-sm mt-1.5 mb-5 max-w-sm mx-auto">
                  Thank you for contacting Fastcase. Our team will respond within 1 business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', phone: '', organization: '', subject: '', message: '' });
                  }}
                  className="btn-primary text-sm"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-heading font-[800] text-lg text-slate-900 mb-4">Send a Message</h2>

                {error && (
                  <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        inputMode="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        inputMode="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Subject <span className="text-rose-500">*</span>
                      </label>
                      <select
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] focus:bg-white cursor-pointer"
                      >
                        <option value="">Select subject…</option>
                        {contactReasons.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      required
                      rows={4}
                      placeholder="How can we help you?"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/30 focus:border-[#059669] focus:bg-white resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#013B36] hover:bg-[#024E47] text-white font-bold text-sm py-3 rounded-xl transition cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Submitting…' : <>Submit Message <Send className="w-4 h-4" /></>}
                  </button>
                </form>
              </>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}
