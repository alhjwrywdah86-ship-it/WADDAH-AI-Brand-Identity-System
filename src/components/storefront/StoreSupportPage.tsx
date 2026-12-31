import { useState } from 'react';
import { Check, Copy, RotateCcw, Send } from 'lucide-react';
import { BRAND_META, Language } from '../../data/brandData';
import { OFFICIAL_ASSETS } from '../../data/products';
import { useProducts } from '../../context/ProductsContext';

interface StoreSupportPageProps {
  lang: Language;
}

interface FormState {
  name: string;
  email: string;
  productId: string;
  topic: string;
  message: string;
}

interface FormErrorKeys {
  name?: boolean;
  email?: boolean;
  message?: boolean;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  productId: 'general',
  topic: 'general-inquiry',
  message: '',
};

const TOPICS = [
  { id: 'general-inquiry', ar: 'استفسار عام', en: 'General Inquiry' },
  { id: 'product-support', ar: 'دعم تطبيق أو منتج', en: 'Application / Product Support' },
  { id: 'early-access', ar: 'طلب تجربة أو شراء', en: 'Early Access / Order Request' },
  { id: 'partnership', ar: 'شراكة أو تعاون', en: 'Partnership & Collaboration' },
];

export function StoreSupportPage({ lang }: StoreSupportPageProps) {
  const isAr = lang === 'ar';
  const { items, apps, services } = useProducts();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errorKeys, setErrorKeys] = useState<FormErrorKeys>({});
  const [submittedData, setSubmittedData] = useState<FormState | null>(null);
  const [copied, setCopied] = useState(false);

  const errors: Partial<Record<'name' | 'email' | 'message', string>> = {
    name: errorKeys.name
      ? isAr
        ? 'يرجى إدخال الاسم الكامل (حرفين على الأقل).'
        : 'Please enter your name (at least 2 characters).'
      : undefined,
    email: errorKeys.email
      ? isAr
        ? 'يرجى إدخال بريد إلكتروني صحيح.'
        : 'Please enter a valid email address.'
      : undefined,
    message: errorKeys.message
      ? isAr
        ? 'يرجى كتابة تفاصيل الرسالة (10 أحرف على الأقل).'
        : 'Please provide at least 10 characters in your message.'
      : undefined,
  };

  const validate = (): FormErrorKeys => {
    const next: FormErrorKeys = {};
    if (form.name.trim().length < 2) {
      next.name = true;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      next.email = true;
    }
    if (form.message.trim().length < 10) {
      next.message = true;
    }
    return next;
  };

  const buildSummaryText = (data: FormState) => {
    const selectedProduct =
      data.productId === 'general'
        ? isAr
          ? 'عام — WADDAH AI'
          : 'General — WADDAH AI'
        : (() => {
            const p = items.find((item) => item.id === data.productId);
            return p ? (isAr ? p.displayTitleAr : p.displayTitleEn) : data.productId;
          })();
    const selectedTopic = TOPICS.find((t) => t.id === data.topic);
    const topicLabel = selectedTopic
      ? isAr
        ? selectedTopic.ar
        : selectedTopic.en
      : data.topic;

    return [
      `WADDAH AI — ${isAr ? 'طلب دعم وتواصل' : 'Support & Contact Request'}`,
      '--------------------------------',
      `${isAr ? 'الاسم' : 'Name'}: ${data.name.trim()}`,
      `${isAr ? 'البريد الإلكتروني' : 'Email'}: ${data.email.trim()}`,
      `${isAr ? 'المنتج / الخدمة' : 'Product / Service'}: ${selectedProduct}`,
      `${isAr ? 'الموضوع' : 'Topic'}: ${topicLabel}`,
      `${isAr ? 'التفاصيل' : 'Message'}:`,
      data.message.trim(),
    ].join('\n');
  };

  const summary = submittedData ? buildSummaryText(submittedData) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrorKeys(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmittedData({ ...form });
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summary;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrorKeys({});
    setSubmittedData(null);
    setCopied(false);
  };

  return (
    <main>
      {/* Header */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20 border-b border-[#E8B84A]/15 before:pointer-events-none before:absolute before:-top-36 before:start-[-7rem] before:h-[24rem] before:w-[24rem] before:rounded-full before:bg-[#E8B84A]/[0.06] before:blur-3xl">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? 'الدعم والتواصل' : 'Support & Contact'}
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-tight max-w-3xl">
            {isAr
              ? 'جهّز رسالتك واستفسارك بدقة'
              : 'Prepare a Structured Support or Inquiry Request'}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-2xl">
            {isAr
              ? 'يعمل هذا النموذج محلياً داخل المتصفح مع التحقق الفوري من البيانات وتوليد ملخص منسق جاهز للنسخ والمشاركة عبر القنوات الرسمية عند إعلانها.'
              : 'This form validates locally in your browser and produces a formatted summary ready to copy—no backend service, exposed API keys, or unverified email addresses are used.'}
          </p>
        </div>
      </section>

      {/* Form + Guidance */}
      <section className="py-12 sm:py-16 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7 rounded-2xl border border-[#F5F7FA]/10 bg-gradient-to-br from-[#151E2C] to-[#0E1522] p-6 sm:p-8 shadow-[0_18px_48px_rgba(0,0,0,0.22)]">
            {summary ? (
              <div className="space-y-6">
                <div className="pb-5 border-b border-[#F5F7FA]/10">
                  <p className="text-xs font-semibold text-[#E8B84A]">
                    {isAr ? 'تم التحقق بنجاح' : 'Validated Locally'}
                  </p>
                  <h2 className="mt-1.5 text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
                    {isAr
                      ? 'ملخص الطلب جاهز للنسخ'
                      : 'Your Formatted Request Is Ready'}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-[#A9B7C6] leading-relaxed">
                    {isAr
                      ? 'نظراً لكون الموقع ثابتاً بدون خادم خلفي، لم يتم إرسال البيانات عبر الإنترنت. يمكنك نسخ الملخص أدناه والاحتفاظ به.'
                      : 'Because this site runs statically without a backend, nothing was transmitted. Copy the formatted request below for your records.'}
                  </p>
                </div>

                <pre className="p-4 sm:p-5 bg-[#080D16] border border-[#F5F7FA]/15 text-xs sm:text-sm text-[#F5F7FA] whitespace-pre-wrap break-words leading-relaxed font-sans">
                  {summary}
                </pre>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:-translate-y-0.5 hover:bg-[#F0C764] transition-all duration-300 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {copied
                        ? isAr
                          ? 'تم نسخ الملخص'
                          : 'Copied to Clipboard'
                        : isAr
                        ? 'نسخ الملخص المنسّق'
                        : 'Copy Formatted Request'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isAr ? 'إنشاء طلب جديد' : 'New Request'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="support-name"
                      className="block text-xs font-medium text-[#F5F7FA] mb-2"
                    >
                      {isAr ? 'الاسم الكامل *' : 'Full Name *'}
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errorKeys.name) setErrorKeys((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder={isAr ? 'اكتب اسمك هنا' : 'Your name'}
                      aria-invalid={Boolean(errors.name)}
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/60 focus:outline-none focus:border-[#E8B84A] transition-colors"
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-[#E8B84A]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="support-email"
                      className="block text-xs font-medium text-[#F5F7FA] mb-2"
                    >
                      {isAr ? 'البريد الإلكتروني *' : 'Email Address *'}
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      dir="ltr"
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        if (errorKeys.email) setErrorKeys((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/60 focus:outline-none focus:border-[#E8B84A] transition-colors ${
                        isAr ? 'text-right' : 'text-left'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-[#E8B84A]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="support-product"
                      className="block text-xs font-medium text-[#F5F7FA] mb-2"
                    >
                      {isAr ? 'التطبيق / المنتج / الخدمة' : 'App / Product / Service'}
                    </label>
                    <select
                      id="support-product"
                      value={form.productId}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, productId: e.target.value }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A] transition-colors"
                    >
                      <option value="general">
                        {isAr ? 'استفسار عام — WADDAH AI' : 'General — WADDAH AI'}
                      </option>
                      <optgroup label={isAr ? 'التطبيقات الرسمية' : 'Official Applications'}>
                        {apps.map((product) => (
                          <option key={product.id} value={product.id}>
                            {isAr ? product.displayTitleAr : product.displayTitleEn}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup
                        label={
                          isAr
                            ? 'المنتجات الرقمية والخدمات'
                            : 'Digital Products & Services'
                        }
                      >
                        {services.map((product) => (
                          <option key={product.id} value={product.id}>
                            {isAr ? product.displayTitleAr : product.displayTitleEn}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="support-topic"
                      className="block text-xs font-medium text-[#F5F7FA] mb-2"
                    >
                      {isAr ? 'نوع الرسالة' : 'Topic'}
                    </label>
                    <select
                      id="support-topic"
                      value={form.topic}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, topic: e.target.value }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A] transition-colors"
                    >
                      {TOPICS.map((topic) => (
                        <option key={topic.id} value={topic.id}>
                          {isAr ? topic.ar : topic.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="support-message"
                    className="block text-xs font-medium text-[#F5F7FA] mb-2"
                  >
                    {isAr ? 'تفاصيل الرسالة *' : 'Message *'}
                  </label>
                  <textarea
                    id="support-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      if (errorKeys.message) {
                        setErrorKeys((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder={
                      isAr
                        ? 'اكتب استفسارك أو طلبك حول التطبيق أو الخدمة...'
                        : 'Describe your question, feedback, or request...'
                    }
                    aria-invalid={Boolean(errors.message)}
                    className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/60 focus:outline-none focus:border-[#E8B84A] transition-colors resize-y"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-[#E8B84A]" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-[#A9B7C6]">
                    {isAr
                      ? 'لا يتم إرسال أي بيانات إلى خادم خارجي.'
                      : 'No data is transmitted to any external server.'}
                  </p>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs sm:text-sm font-semibold bg-[#E8B84A] text-[#080D16] shadow-[0_8px_24px_rgba(232,184,74,0.14)] hover:-translate-y-0.5 hover:bg-[#F0C764] transition-all duration-300 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isAr ? 'تجهيز ملخص الطلب' : 'Generate Request Summary'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Side Guidance */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-[#E8B84A]/20 bg-gradient-to-br from-[#151E2C] to-[#0E1522] p-6 space-y-4 shadow-[0_14px_38px_rgba(0,0,0,0.18)]">
              <div dir="ltr" className="inline-flex items-center gap-3">
                <img
                  src={OFFICIAL_ASSETS.monogramDark}
                  alt=""
                  className="w-7 h-7 object-contain shrink-0"
                />
                <span className="text-sm font-bold tracking-[0.1em] text-[#F5F7FA]">
                  WADDAH <span className="text-[#E8B84A]">AI</span>
                </span>
              </div>

              <p className="text-sm text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'نلتزم بالشفافية الكاملة: ستُضاف عناوين البريد الإلكتروني وروابط الدعم الرسمية في هذه الصفحة فور تفعيلها رسمياً، دون إدراج أي بيانات اتصال افتراضية.'
                  : 'For complete transparency, official support email addresses and channels will be published here once officially active—no placeholder contact info is displayed.'}
              </p>

              <dl className="divide-y divide-[#F5F7FA]/10 border-t border-[#F5F7FA]/10 text-xs">
                <div className="py-3 flex items-center justify-between gap-3">
                  <dt className="text-[#A9B7C6]">
                    {isAr ? 'القيادة' : 'Leadership'}
                  </dt>
                  <dd dir="ltr" className="text-[#F5F7FA] font-medium">
                    {BRAND_META.founder}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <dt className="text-[#A9B7C6]">{isAr ? 'الصفة' : 'Role'}</dt>
                  <dd dir={isAr ? 'rtl' : 'ltr'} className="text-[#F5F7FA]">
                    {isAr ? BRAND_META.founderTitleAr : BRAND_META.founderTitle}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <dt className="text-[#A9B7C6]">
                    {isAr ? 'نطاق الموقع' : 'Current Mode'}
                  </dt>
                  <dd className="text-[#E8B84A]">
                    {isAr ? 'بوابة ثابتة (بدون خادم خلفي)' : 'Static Client-Side'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
