import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Github, Linkedin, Loader2, Send } from 'lucide-react';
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
      setSubmitError('Unable to send your message right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 overflow-x-clip border-t border-[#003893]/10 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left 5 Columns: Clear Crimson CTA & Deep Blue Secondary Copy Button */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, ease: EASE_SMOOTH }}
            className="relative lg:col-span-5"
          >
            {/* Ribbon Terminus Anchor */}
            <span
              data-ribbon-anchor="contact"
              data-scroll-anchor="contact"
              aria-hidden="true"
              className="pointer-events-none absolute top-2 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:top-2 lg:-left-10"
            />

            <p className="font-mono text-xs font-semibold tracking-wide text-[#DC143C]">
              Contact
            </p>
            <h2
              id="contact-heading"
              className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#003893] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]"
            >
              Let&apos;s build something remarkable.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Available for modern web platforms, AI-driven applications, and bespoke digital
              products. Send a brief note using the form or connect on social profiles.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#003893]/28 bg-white px-5 text-sm font-semibold text-[#003893] transition-colors hover:border-[#003893] hover:bg-[#003893] hover:text-white"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#003893]/28 bg-white px-5 text-sm font-semibold text-[#003893] transition-colors hover:border-[#003893] hover:bg-[#003893] hover:text-white"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  LinkedIn
                </a>
              )}
            </div>

            <p className="mt-6 font-mono text-xs text-[#475569]">
              {profile.location} · {profile.responseTime}
            </p>
          </motion.div>

          {/* Right 7 Columns: Clean White Inquiry Form with Crimson Submit CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, delay: 0.08, ease: EASE_SMOOTH }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-[#003893]/14 bg-[#F8FAFC] p-6 shadow-[0_14px_34px_-22px_rgba(0,56,147,0.2)] sm:p-8">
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
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#DC143C]" aria-hidden="true" />
                    <h3 className="mt-4 text-xl font-bold text-[#003893]">Message received</h3>
                    <p className="mt-2 text-sm text-[#475569]">
                      Thank you for reaching out. I will reply at your email shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#003893]/28 bg-white px-5 text-sm font-semibold text-[#003893] transition-colors hover:bg-[#003893] hover:text-white cursor-pointer"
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
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`${idPrefix}-name`}
                          className="block font-mono text-xs font-semibold text-[#003893]"
                        >
                          Name
                        </label>
                        <input
                          id={`${idPrefix}-name`}
                          type="text"
                          value={values.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          placeholder="Your name"
                          className="mt-2 block h-11 w-full rounded-lg border border-[#003893]/18 bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#475569]/70 transition-colors focus:border-[#DC143C] focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1.5 font-mono text-xs text-[#DC143C]">{errors.name}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`${idPrefix}-email`}
                          className="block font-mono text-xs font-semibold text-[#003893]"
                        >
                          Email
                        </label>
                        <input
                          id={`${idPrefix}-email`}
                          type="email"
                          value={values.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          placeholder="Your email address"
                          className="mt-2 block h-11 w-full rounded-lg border border-[#003893]/18 bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#475569]/70 transition-colors focus:border-[#DC143C] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1.5 font-mono text-xs text-[#DC143C]">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${idPrefix}-message`}
                        className="block font-mono text-xs font-semibold text-[#003893]"
                      >
                        Project brief
                      </label>
                      <textarea
                        id={`${idPrefix}-message`}
                        rows={4}
                        value={values.message}
                        onChange={(e) => handleChange('message', e.target.value)}
                        placeholder="Share what you are building, goals, and timeline..."
                        className="mt-2 block w-full rounded-lg border border-[#003893]/18 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#475569]/70 transition-colors focus:border-[#DC143C] focus:outline-none"
                      />
                      {errors.message && (
                        <p className="mt-1.5 font-mono text-xs text-[#DC143C]">{errors.message}</p>
                      )}
                    </div>

                    {submitError && (
                      <p role="alert" className="font-mono text-xs text-[#DC143C]">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#DC143C] px-7 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(220,20,60,0.5)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#B01030] disabled:opacity-65 cursor-pointer sm:w-auto"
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
