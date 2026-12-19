import { useEffect, useRef, useState, FormEvent } from 'react';
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
  Info,
} from 'lucide-react';
import {
  SERVICES,
  SITE_CONFIG,
  ServiceCategory,
  buildWhatsAppUrl,
} from '../data/siteConfig';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  selectedService: ServiceCategory | '';
  onServiceChange: (service: ServiceCategory | '') => void;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  service: ServiceCategory | '';
  subject: string;
  message: string;
  website: string; // honeypot field
}

type FormErrors = Partial<
  Record<'name' | 'email' | 'phone' | 'subject' | 'message', string>
>;

interface ApiErrorState {
  code: string;
  title: string;
  message: string;
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  phone: '',
  businessName: '',
  service: '',
  subject: '',
  message: '',
  website: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d\s().-]{7,25}$/;
const MAX_MESSAGE_LENGTH = 3000;

function generateSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function ContactSection({
  selectedService,
  onServiceChange,
}: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>({
    ...INITIAL_VALUES,
    service: selectedService,
    subject: selectedService ? `Inquiry about ${selectedService}` : '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<ApiErrorState | null>(null);
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);
  const [deliveryConfigured, setDeliveryConfigured] = useState<boolean | null>(null);

  const inFlightRef = useRef(false);
  const submissionIdRef = useRef<string>(generateSubmissionId());
  const autoSubjectRef = useRef<boolean>(Boolean(selectedService));

  // Lightweight check against backend (exposes only boolean configured state, never keys)
  useEffect(() => {
    let active = true;
    fetch('/api/contact/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && data && typeof data.configured === 'boolean') {
          setDeliveryConfigured(data.configured);
        }
      })
      .catch(() => {
        // Leave null if status check fails; submit will still handle errors honestly
      });
    return () => {
      active = false;
    };
  }, []);

  // Pre-fill service & subject when triggered from Services or Project Modal
  useEffect(() => {
    if (!selectedService) return;
    setValues((prev) => {
      const shouldUpdateSubject = !prev.subject.trim() || autoSubjectRef.current;
      if (shouldUpdateSubject) {
        autoSubjectRef.current = true;
      }
      return {
        ...prev,
        service: selectedService,
        subject: shouldUpdateSubject
          ? `Inquiry about ${selectedService}`
          : prev.subject,
      };
    });
    setErrors((prev) => {
      if (!prev.subject) return prev;
      const next = { ...prev };
      delete next.subject;
      return next;
    });
    setSubmittedData(null);
    setApiError(null);
  }, [selectedService]);

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    const name = data.name.trim();
    const email = data.email.trim();
    const phone = data.phone.trim();
    const subject = data.subject.trim();
    const message = data.message.trim();

    if (name.length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    } else if (name.length > 120) {
      nextErrors.name = 'Name must be 120 characters or fewer.';
    }

    if (!email) {
      nextErrors.email = 'Please enter your email address.';
    } else if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      nextErrors.email =
        'Please enter a valid email address (for example, name@domain.com).';
    }

    if (phone && !PHONE_REGEX.test(phone)) {
      nextErrors.phone =
        'Please enter a valid phone number or leave this field blank.';
    }

    if (subject.length < 3) {
      nextErrors.subject = 'Please enter a subject (at least 3 characters).';
    } else if (subject.length > 160) {
      nextErrors.subject = 'Subject must be 160 characters or fewer.';
    }

    if (message.length < 15) {
      nextErrors.message =
        'Please enter a message of at least 15 characters.';
    } else if (message.length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = `Message must be ${MAX_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`;
    }

    return nextErrors;
  };

  const handleFieldChange = (field: keyof FormValues, value: string) => {
    if (field === 'subject') {
      autoSubjectRef.current = false;
    }
    setValues((prev) => ({ ...prev, [field]: value }));

    if (field === 'service') {
      onServiceChange(value as ServiceCategory | '');
    }

    // Regenerate idempotency key when user meaningfully edits their draft after an error
    if (apiError && apiError.code !== 'DUPLICATE_SUBMISSION') {
      submissionIdRef.current = generateSubmissionId();
    }

    if (field !== 'businessName' && field !== 'service' && field !== 'website') {
      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    }

    if (apiError) {
      setApiError(null);
    }
  };

  const focusFirstError = (fieldErrors: FormErrors) => {
    const firstKey = Object.keys(fieldErrors)[0];
    if (firstKey) {
      document.getElementById(`contact-${firstKey}`)?.focus();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Prevent accidental double submissions synchronously
    if (inFlightRef.current || isSubmitting) {
      return;
    }

    setApiError(null);
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      focusFirstError(validationErrors);
      return;
    }

    inFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          businessName: values.businessName.trim(),
          service: values.service,
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: values.website,
          submissionId: submissionIdRef.current,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        error?: string;
        fieldErrors?: FormErrors;
      } | null;

      if (!response.ok || !payload?.ok) {
        const code = payload?.code ?? 'SUBMISSION_FAILED';

        if (code === 'VALIDATION_ERROR' && payload?.fieldErrors) {
          setErrors(payload.fieldErrors);
          focusFirstError(payload.fieldErrors);
        }

        if (code === 'EMAIL_NOT_CONFIGURED') {
          setDeliveryConfigured(false);
          setApiError({
            code,
            title: 'Email delivery is not configured yet',
            message:
              payload?.error ??
              'Your message was not sent because the server email integration has not been configured.',
          });
        } else if (code === 'DUPLICATE_SUBMISSION') {
          setApiError({
            code,
            title: 'Duplicate submission prevented',
            message:
              payload?.error ??
              'This inquiry was already received recently. Please wait a moment before submitting again.',
          });
        } else if (code === 'RATE_LIMITED') {
          setApiError({
            code,
            title: 'Too many requests',
            message:
              payload?.error ??
              'You have sent several inquiries in a short period. Please wait a few minutes and try again.',
          });
        } else if (code === 'VALIDATION_ERROR') {
          setApiError({
            code,
            title: 'Please check your details',
            message:
              payload?.error ??
              'Some fields need attention before your message can be sent.',
          });
        } else {
          setApiError({
            code,
            title: 'Message could not be delivered',
            message:
              payload?.error ??
              'We could not deliver your inquiry right now. Your message was not sent—please try again or contact us via email or WhatsApp.',
          });
        }
        return;
      }

      // Confirmed delivered by backend email provider
      setSubmittedData({ ...values });
      setValues(INITIAL_VALUES);
      setErrors({});
      autoSubjectRef.current = false;
      submissionIdRef.current = generateSubmissionId();
      onServiceChange('');
    } catch {
      setApiError({
        code: 'NETWORK_ERROR',
        title: 'Unable to reach the server',
        message:
          'We could not connect to submit your message. Your message was not sent—please check your internet connection and try again.',
      });
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setApiError(null);
    setErrors({});
    submissionIdRef.current = generateSubmissionId();
  };

  const whatsappLink = buildWhatsAppUrl(
    values.subject.trim()
      ? `Hello BrightWave Studio, ${values.subject.trim()}.`
      : values.service
        ? `Hello BrightWave Studio, I would like to inquire about ${values.service} for my business.`
        : SITE_CONFIG.contact.whatsappMessage
  );

  const inputBaseClass =
    'w-full min-h-[48px] px-4 py-3.5 text-base sm:text-sm text-white placeholder-slate-500 bg-[#081020] rounded-xl border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/45 disabled:opacity-60 disabled:cursor-not-allowed';

  return (
    <section
      id="contact"
      className="relative bg-[#060B16] py-16 sm:py-24 md:py-32 overflow-hidden"
    >
      {/* Subtle bottom radial sheen matching hero restraint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-[-6%] w-[560px] h-[420px] rounded-full bg-blue-600/8 blur-[110px]"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left column: Contact details & WhatsApp link */}
          <Reveal className="lg:col-span-5 min-w-0 space-y-8">
            <SectionHeading
              eyebrow="Contact Us"
              title="Tell us about what you are building next."
              description="Share a few details about your business and goals. Whether you need a new website, clearer search visibility, or consistent branding, we are happy to walk through a practical next step."
            />

            <div className="space-y-5 pt-7 border-t border-slate-800/80">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-blue-300" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Studio Location</p>
                  <p className="text-sm text-slate-400 mt-0.5 leading-relaxed">
                    {SITE_CONFIG.location.area}, {SITE_CONFIG.location.country}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-blue-300" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Email (Placeholder)</p>
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    className="text-sm text-slate-300 hover:text-blue-300 transition-colors mt-0.5 inline-block break-all"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-blue-300" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Phone (Placeholder)</p>
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    className="text-sm text-slate-300 hover:text-blue-300 transition-colors mt-0.5 inline-block tabular-nums"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-blue-300" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Working Hours</p>
                  <p className="text-sm text-slate-400 mt-0.5">
                    {SITE_CONFIG.contact.hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-7 border-t border-slate-800/80 space-y-3">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 text-sm font-medium text-white surface-card surface-card-interactive rounded-xl w-full sm:w-auto"
              >
                <MessageCircle className="w-4 h-4 text-blue-300" aria-hidden="true" />
                Chat on WhatsApp (Placeholder)
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </a>
              <p className="text-xs leading-relaxed text-slate-400">
                WhatsApp link uses placeholder number{' '}
                <span className="text-slate-300 tabular-nums">
                  {SITE_CONFIG.contact.whatsappDisplay}
                </span>
                . Replace it with your live business number before publishing.
              </p>
            </div>
          </Reveal>

          {/* Right column: Validated server-backed contact form */}
          <Reveal delay={90} className="lg:col-span-7 min-w-0">
            <div className="p-5 sm:p-8 md:p-10 rounded-2xl surface-card">
              {submittedData ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-6 flex flex-col items-start gap-4 animate-panel-enter"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-400/35 flex items-center justify-center">
                    <CheckCircle2
                      className="w-6 h-6 text-blue-300"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-white">
                    Thank you, {submittedData.name}. Your inquiry has been delivered.
                  </h3>
                  <p className="text-sm md:text-base leading-relaxed text-slate-300 max-w-lg">
                    Our server confirmed delivery of your message regarding{' '}
                    <span className="text-white font-medium">{submittedData.subject}</span>.
                    We will reply to your email address as soon as possible.
                  </p>

                  <dl className="w-full mt-2 p-4 sm:p-5 rounded-xl bg-[#081020] border border-slate-800 space-y-2.5 text-sm">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-slate-400 shrink-0">Reply email</dt>
                      <dd className="text-slate-200 break-all">{submittedData.email}</dd>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-slate-400 shrink-0">Subject</dt>
                      <dd className="text-slate-200 break-words">{submittedData.subject}</dd>
                    </div>
                    {submittedData.service && (
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-slate-400 shrink-0">Service interest</dt>
                        <dd className="text-slate-200">{submittedData.service}</dd>
                      </div>
                    )}
                    {submittedData.businessName && (
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-slate-400 shrink-0">Business name</dt>
                        <dd className="text-slate-200 break-words">
                          {submittedData.businessName}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-3 min-h-[46px] px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={isSubmitting}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-white tracking-tight">
                      Send an inquiry
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-400">
                      Fields marked with * are required. Submissions are validated on both
                      your browser and our server.
                    </p>
                  </div>

                  {/* Honest setup notice when email credentials are not configured yet */}
                  {deliveryConfigured === false && !apiError && (
                    <div
                      role="note"
                      className="p-4 rounded-xl bg-amber-500/8 border border-amber-400/25 flex items-start gap-3 text-sm text-amber-100/90"
                    >
                      <Info
                        className="w-4 h-4 text-amber-300 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div className="leading-relaxed">
                        <p className="font-medium text-amber-200">
                          Email delivery setup required
                        </p>
                        <p className="mt-1 text-xs sm:text-sm text-amber-100/80">
                          The contact endpoint is active, but server email credentials (
                          <code className="text-amber-200">RESEND_API_KEY</code>,{' '}
                          <code className="text-amber-200">CONTACT_TO_EMAIL</code>,{' '}
                          <code className="text-amber-200">CONTACT_FROM_EMAIL</code>) are
                          not configured yet. Submitting will validate your fields and
                          report honestly that delivery is pending setup.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Honest error banner (preserves all typed inputs) */}
                  {apiError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="p-4 rounded-xl bg-rose-500/10 border border-rose-400/35 flex items-start gap-3 text-sm"
                    >
                      <AlertCircle
                        className="w-5 h-5 text-rose-300 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 leading-relaxed">
                        <p className="font-medium text-rose-200">{apiError.title}</p>
                        <p className="mt-1 text-xs sm:text-sm text-rose-100/90 break-words">
                          {apiError.message}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Hidden honeypot field against automated spam bots */}
                  <div
                    aria-hidden="true"
                    className="sr-only"
                  >
                    <label htmlFor="contact-website">Leave this field empty</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(e) => handleFieldChange('website', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Full Name <span className="text-blue-400">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={120}
                        disabled={isSubmitting}
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'error-name' : undefined}
                        placeholder="Your full name"
                        className={`${inputBaseClass} ${
                          errors.name
                            ? 'border-rose-400/80'
                            : 'border-slate-700/80 focus:border-blue-400'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="error-name"
                          role="alert"
                          className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Email Address <span className="text-blue-400">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        disabled={isSubmitting}
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                        placeholder="you@business.com"
                        className={`${inputBaseClass} ${
                          errors.email
                            ? 'border-rose-400/80'
                            : 'border-slate-700/80 focus:border-blue-400'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="error-email"
                          role="alert"
                          className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Phone / WhatsApp <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={25}
                        disabled={isSubmitting}
                        value={values.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'error-phone' : undefined}
                        placeholder="+91 00000 00000"
                        className={`${inputBaseClass} ${
                          errors.phone
                            ? 'border-rose-400/80'
                            : 'border-slate-700/80 focus:border-blue-400'
                        }`}
                      />
                      {errors.phone && (
                        <p
                          id="error-phone"
                          role="alert"
                          className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-businessName"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Business Name <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <input
                        id="contact-businessName"
                        name="businessName"
                        type="text"
                        autoComplete="organization"
                        maxLength={120}
                        disabled={isSubmitting}
                        value={values.businessName}
                        onChange={(e) => handleFieldChange('businessName', e.target.value)}
                        placeholder="Your business or startup"
                        className={`${inputBaseClass} border-slate-700/80 focus:border-blue-400`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Subject <span className="text-blue-400">*</span>
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        maxLength={160}
                        disabled={isSubmitting}
                        value={values.subject}
                        onChange={(e) => handleFieldChange('subject', e.target.value)}
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={errors.subject ? 'error-subject' : undefined}
                        placeholder="How can we help?"
                        className={`${inputBaseClass} ${
                          errors.subject
                            ? 'border-rose-400/80'
                            : 'border-slate-700/80 focus:border-blue-400'
                        }`}
                      />
                      {errors.subject && (
                        <p
                          id="error-subject"
                          role="alert"
                          className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{errors.subject}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Service Interest <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <select
                        id="contact-service"
                        name="service"
                        disabled={isSubmitting}
                        value={values.service}
                        onChange={(e) => handleFieldChange('service', e.target.value)}
                        className={`${inputBaseClass} ${
                          values.service ? 'text-white' : 'text-slate-400'
                        } border-slate-700/80 focus:border-blue-400`}
                      >
                        <option value="" className="bg-[#081020] text-slate-400">
                          General inquiry
                        </option>
                        {SERVICES.map((service) => (
                          <option
                            key={service.id}
                            value={service.title}
                            className="bg-[#081020] text-white"
                          >
                            {service.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Message <span className="text-blue-400">*</span>
                      </label>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {values.message.length}/{MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      maxLength={MAX_MESSAGE_LENGTH}
                      disabled={isSubmitting}
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'error-message' : undefined}
                      placeholder="Briefly describe your business, what you would like to improve, and your approximate timeline..."
                      className={`${inputBaseClass} resize-y ${
                        errors.message
                          ? 'border-rose-400/80'
                          : 'border-slate-700/80 focus:border-blue-400'
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="error-message"
                        role="alert"
                        className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-300"
                      >
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-600/70 disabled:cursor-not-allowed rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_26px_-14px_rgba(37,99,235,0.75)] transition-all duration-150 cursor-pointer whitespace-nowrap"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="w-4 h-4 animate-spin"
                            aria-hidden="true"
                          />
                          Sending Message...
                        </>
                      ) : (
                        'Send Inquiry'
                      )}
                    </button>
                    <p className="text-xs text-slate-400">
                      Protected by server-side validation and duplicate prevention.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
