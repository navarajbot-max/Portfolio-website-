import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Copy, Loader2, Mail, Send } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { submitPublicInquiry } from '../lib/cmsService';
import { EMAIL_REGEX, LIMITS } from '../lib/validation';

interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFormValues, string>>;

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function ContactSection() {
  const { profile } = useSiteData();
  const idPrefix = useId();
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const contactEmail = profile.email || 'navrajbot@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors: ContactErrors = {};
    if (!values.name.trim() || values.name.trim().length < 2) {
      validationErrors.name = 'Please enter your name.';
    }
    if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
      validationErrors.email = 'Please enter a valid email address.';
    }
    if (!values.message.trim() || values.message.trim().length < LIMITS.inquiryMessageMin) {
      validationErrors.message = `Please write at least ${LIMITS.inquiryMessageMin} characters.`;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      await submitPublicInquiry({
        name: values.name,
        email: values.email,
        projectType: 'Project Inquiry',
        message: values.message,
        language: 'en',
      });
      setSubmitted(true);
      setValues({ name: '', email: '', message: '' });
    } catch {
      setSubmitError(
        `Unable to send your message right now. Please email ${contactEmail} directly.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 overflow-x-clip py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1240px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left 5 Columns: Ribbon Terminus Node + Direct Invitation */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, ease: EASE_SMOOTH }}
            className="lg:col-span-5"
          >
            <div className="relative lg:flex lg:items-center lg:gap-5">
              <span
                data-ribbon-anchor="contact"
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:hidden"
              />
              <div className="hidden lg:flex lg:items-center lg:justify-center">
                <span
                  data-ribbon-anchor="contact"
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                />
              </div>
              <p className="font-mono text-xs font-medium tracking-wide text-white/80">
                Start a Conversation
              </p>
            </div>
            <h2
              id="contact-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]"
            >
              Let&apos;s build something remarkable.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/82">
              Open for modern web platforms, AI-driven applications, and bespoke digital
              products. Reach out directly by email or send a brief note.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-[#061B49] shadow-[0_14px_34px_-12px_rgba(4,14,38,0.5)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-white/92"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {contactEmail}
              </a>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                aria-label="Copy email address"
                className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-white/25 bg-white/[0.08] text-white transition-colors hover:border-white hover:bg-white/15 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <p className="mt-6 font-mono text-xs text-white/65">
              {profile.location} · {profile.responseTime}
            </p>
          </motion.div>

          {/* Right 7 Columns: Open Minimalist Inquiry Flow */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, delay: 0.08, ease: EASE_SMOOTH }}
            className="lg:col-span-7"
          >
            <div className="border-t border-white/25 pt-7 lg:border-t-0 lg:border-l lg:border-white/20 lg:pt-0 lg:pl-12">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    aria-live="polite"
                    className="py-10 text-center"
                  >
                    <CheckCircle2 className="mx-auto h-9 w-9 text-white" aria-hidden="true" />
                    <h3 className="mt-4 text-xl font-bold text-white">Message received</h3>
                    <p className="mt-2 text-sm text-white/80">
                      Thank you for reaching out. I will reply at your email shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/30 px-5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#061B49] cursor-pointer"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={(e) => void handleSubmit(e)}
                    noValidate
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`${idPrefix}-name`}
                          className="block font-mono text-xs font-medium text-white/80"
                        >
                          Name
                        </label>
                        <input
                          id={`${idPrefix}-name`}
                          type="text"
                          value={values.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          placeholder="Your name"
                          className="mt-2 block h-11 w-full border-b border-white/30 bg-transparent px-0 text-sm text-white placeholder:text-white/45 transition-colors focus:border-white focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1.5 font-mono text-xs text-[#FFD6DE]">{errors.name}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`${idPrefix}-email`}
                          className="block font-mono text-xs font-medium text-white/80"
                        >
                          Email
                        </label>
                        <input
                          id={`${idPrefix}-email`}
                          type="email"
                          value={values.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          placeholder="you@example.com"
                          className="mt-2 block h-11 w-full border-b border-white/30 bg-transparent px-0 text-sm text-white placeholder:text-white/45 transition-colors focus:border-white focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1.5 font-mono text-xs text-[#FFD6DE]">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${idPrefix}-message`}
                        className="block font-mono text-xs font-medium text-white/80"
                      >
                        Project brief
                      </label>
                      <textarea
                        id={`${idPrefix}-message`}
                        rows={4}
                        value={values.message}
                        onChange={(e) => handleChange('message', e.target.value)}
                        placeholder="Share what you are building, goals, and timeline..."
                        className="mt-2 block w-full border-b border-white/30 bg-transparent px-0 py-2.5 text-sm text-white placeholder:text-white/45 transition-colors focus:border-white focus:outline-none"
                      />
                      {errors.message && (
                        <p className="mt-1.5 font-mono text-xs text-[#FFD6DE]">{errors.message}</p>
                      )}
                    </div>

                    {submitError && (
                      <p role="alert" className="font-mono text-xs text-[#FFD6DE]">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#C41634] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#A3122B] disabled:opacity-65 cursor-pointer sm:w-auto"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden="true" />
                          Send message
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
