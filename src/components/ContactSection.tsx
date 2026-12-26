import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { type FormEvent, useEffect, useId, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { submitPublicInquiry } from '../lib/cmsService';
import { EMAIL_REGEX, LIMITS } from '../lib/validation';

interface ContactFormValues {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFormValues, string>>;

export default function ContactSection() {
  const { t, currentCode } = useLanguage();
  const { profile, hasCustomProfile } = useSiteData();
  const idPrefix = useId();
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    projectType: t.contact.projectTypes[0],
    message: '',
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Sync default project type when language changes
  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      projectType: t.contact.projectTypes.includes(prev.projectType)
        ? prev.projectType
        : t.contact.projectTypes[0],
    }));
  }, [t.contact.projectTypes]);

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
      validationErrors.name = t.contact.errorName;
    }
    if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
      validationErrors.email = t.contact.errorEmail;
    }
    if (
      !values.message.trim() ||
      values.message.trim().length < LIMITS.inquiryMessageMin
    ) {
      validationErrors.message = t.contact.errorMessage;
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
        projectType: values.projectType,
        message: values.message,
        language: currentCode,
      });
      setSubmitted(true);
      setValues({
        name: '',
        email: '',
        projectType: t.contact.projectTypes[0],
        message: '',
      });
    } catch {
      setSubmitError(
        `Unable to send your message right now. Please email ${profile.email} directly.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
          {/* Left 5 Columns: Direct Contact Info + Socials */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="inline-flex items-center gap-2 text-sm font-bold text-crimson">
              <span className="h-0.5 w-6 rounded-full bg-crimson" aria-hidden="true" />
              {t.contact.eyebrow}
            </p>
            <h2
              id="contact-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl"
            >
              {t.contact.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-text-secondary">
              {t.contact.description}
            </p>

            <div className="mt-8 space-y-4">
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3.5 rounded-xl border border-border-subtle bg-slate-band p-4 transition-colors hover:border-crimson/40 hover:bg-surface"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-white">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-muted">{t.contact.emailLabel}</p>
                  <p className="truncate text-sm font-bold text-navy">{profile.email}</p>
                </div>
              </a>

              <div className="flex items-center gap-3.5 rounded-xl border border-border-subtle bg-slate-band p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-crimson-soft text-crimson">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-text-muted">{t.contact.locationLabel}</p>
                  <p className="text-sm font-bold text-navy">
                    {hasCustomProfile && currentCode === 'en'
                      ? profile.location
                      : t.contact.locationValue}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-border-subtle bg-slate-band p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-crimson-soft text-crimson">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-text-muted">{t.contact.availabilityLabel}</p>
                  <p className="text-sm font-bold text-navy">
                    {hasCustomProfile && currentCode === 'en'
                      ? profile.responseTime
                      : t.contact.responseTime}
                  </p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="mt-8">
              <p className="text-xs font-bold tracking-wide text-text-muted uppercase">
                {t.contact.connectOnline}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3.5 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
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
                    aria-label="LinkedIn profile"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3.5 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    LinkedIn
                  </a>
                )}
                {profile.dribbbleUrl && (
                  <a
                    href={profile.dribbbleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Dribbble profile"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3.5 text-sm font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
                  >
                    Dribbble
                  </a>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right 7 Columns: Accessible Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-border-subtle bg-slate-band p-6 shadow-[var(--shadow-card)] sm:p-8">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success-message"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-border-subtle bg-surface p-8 text-center"
                  >
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-crimson-soft text-crimson">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-xl font-bold text-navy">
                      {t.contact.successTitle}
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
                      {t.contact.successBody}{' '}
                      <a
                        href={`mailto:${profile.email}`}
                        className="font-semibold text-crimson underline underline-offset-2"
                      >
                        {profile.email}
                      </a>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-navy/20 bg-surface px-5 py-2 text-sm font-semibold text-navy transition-colors hover:bg-slate-band cursor-pointer"
                    >
                      {t.contact.sendAnother}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`${idPrefix}-name`}
                          className="block text-sm font-semibold text-navy"
                        >
                          {t.contact.formName}
                        </label>
                        <input
                          id={`${idPrefix}-name`}
                          type="text"
                          autoComplete="name"
                          value={values.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? `${idPrefix}-name-err` : undefined}
                          placeholder={t.contact.formNamePlaceholder}
                          className="mt-1.5 block min-h-[46px] w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm text-navy placeholder:text-text-muted/70 transition-colors focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/20"
                        />
                        {errors.name && (
                          <p
                            id={`${idPrefix}-name-err`}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-crimson"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`${idPrefix}-email`}
                          className="block text-sm font-semibold text-navy"
                        >
                          {t.contact.formEmail}
                        </label>
                        <input
                          id={`${idPrefix}-email`}
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? `${idPrefix}-email-err` : undefined}
                          placeholder={t.contact.formEmailPlaceholder}
                          className="mt-1.5 block min-h-[46px] w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm text-navy placeholder:text-text-muted/70 transition-colors focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/20"
                        />
                        {errors.email && (
                          <p
                            id={`${idPrefix}-email-err`}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-crimson"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${idPrefix}-project-type`}
                        className="block text-sm font-semibold text-navy"
                      >
                        {t.contact.formProjectType}
                      </label>
                      <select
                        id={`${idPrefix}-project-type`}
                        value={values.projectType}
                        onChange={(e) => handleChange('projectType', e.target.value)}
                        className="mt-1.5 block min-h-[46px] w-full rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm text-navy transition-colors focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/20"
                      >
                        {t.contact.projectTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`${idPrefix}-message`}
                        className="block text-sm font-semibold text-navy"
                      >
                        {t.contact.formMessage}
                      </label>
                      <textarea
                        id={`${idPrefix}-message`}
                        rows={4}
                        value={values.message}
                        onChange={(e) => handleChange('message', e.target.value)}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? `${idPrefix}-msg-err` : undefined}
                        placeholder={t.contact.formMessagePlaceholder}
                        className="mt-1.5 block w-full rounded-lg border border-border-subtle bg-surface px-4 py-3 text-sm text-navy placeholder:text-text-muted/70 transition-colors focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/20"
                      />
                      {errors.message && (
                        <p
                          id={`${idPrefix}-msg-err`}
                          className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-crimson"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    {submitError && (
                      <p
                        role="alert"
                        className="flex items-center gap-2 rounded-lg border border-crimson/30 bg-crimson-soft px-3.5 py-2.5 text-xs font-semibold text-crimson"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{submitError}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-crimson px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-crimson-hover hover:shadow-md disabled:opacity-60 sm:w-auto cursor-pointer disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="h-4 w-4" aria-hidden="true" />
                      )}
                      {submitting ? 'Sending...' : t.contact.submitButton}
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
