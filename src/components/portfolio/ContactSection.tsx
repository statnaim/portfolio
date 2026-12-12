import React, { useState } from 'react';
import { Github, Linkedin, Mail, MessageSquare, Phone, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { trackPublicEvent } from '../../services/analyticsService';
import { submitContactMessage } from '../../services/portfolioService';
import { BLUEPRINT_LIMITS } from '../../types/portfolio';
import { formatWhatsAppHref, isSafeUrl, validateEmail } from '../../utils/validation';

export function ContactSection() {
  const { profile, t, isAdmin, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [lastSubmittedAt, setLastSubmittedAt] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    // Silent honeypot spam rejection
    if (honeypot.trim().length > 0) {
      return;
    }

    // Client-side rate-limit cooldown (20 seconds)
    if (Date.now() - lastSubmittedAt < 20000) {
      setStatusMessage({ type: 'error', text: t('contact.rateLimit') });
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > BLUEPRINT_LIMITS.MESSAGE_NAME_MAX) {
      setStatusMessage({ type: 'error', text: t('contact.val.name') });
      return;
    }
    if (!validateEmail(cleanEmail)) {
      setStatusMessage({ type: 'error', text: t('contact.val.email') });
      return;
    }
    if (cleanSubject.length < 2 || cleanSubject.length > BLUEPRINT_LIMITS.MESSAGE_SUBJECT_MAX) {
      setStatusMessage({ type: 'error', text: t('contact.val.subject') });
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > BLUEPRINT_LIMITS.MESSAGE_BODY_MAX) {
      setStatusMessage({ type: 'error', text: t('contact.val.message') });
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });

      setLastSubmittedAt(Date.now());
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setStatusMessage({ type: 'success', text: t('contact.success') });
      showToast(t('contact.success'), 'success');

      void trackPublicEvent({
        eventType: 'contact_submission',
        page: '/',
        contentId: 'contact-form',
        contentTitle: cleanSubject,
        isAdminContext: isAdmin,
      });
    } catch {
      setStatusMessage({ type: 'error', text: t('contact.error') });
      showToast(t('contact.error'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = profile.whatsapp ? formatWhatsAppHref(profile.whatsapp) : '';

  return (
    <section id="contact" className="site-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
            {t('contact.heading')}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('contact.subheading')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Channels */}
          <div className="lg:col-span-5 site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-7 space-y-6">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t('contact.directChannels')}
            </h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#14B8A6] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('contact.emailLabel')}
                  </p>
                  {profile.email ? (
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-medium text-slate-900 dark:text-white hover:text-[#14B8A6]"
                    >
                      {profile.email}
                    </a>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">
                      {t('contact.notConfigured')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#14B8A6] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('contact.phoneLabel')}
                  </p>
                  {profile.phone ? (
                    <a
                      href={`tel:${profile.phone}`}
                      className="font-medium text-slate-900 dark:text-white hover:text-[#14B8A6] tabular-nums"
                    >
                      {profile.phone}
                    </a>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">
                      {t('contact.notConfigured')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="w-4 h-4 text-[#14B8A6] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('contact.whatsappLabel')}
                  </p>
                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-900 dark:text-white hover:text-[#14B8A6]"
                    >
                      {profile.whatsapp}
                    </a>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">
                      {t('contact.notConfigured')}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4">
                {isSafeUrl(profile.linkedinUrl) && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#14B8A6]"
                  >
                    <Linkedin className="w-4 h-4" aria-hidden="true" />
                    LinkedIn
                  </a>
                )}
                {isSafeUrl(profile.githubUrl) && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#14B8A6]"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Validated Contact Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-7 space-y-5"
          >
            {/* Hidden spam honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
                >
                  {t('contact.name')}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.MESSAGE_NAME_MAX}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14B8A6]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
                >
                  {t('contact.email')}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={BLUEPRINT_LIMITS.MESSAGE_EMAIL_MAX}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14B8A6]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
              >
                {t('contact.subject')}
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.MESSAGE_SUBJECT_MAX}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14B8A6]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
              >
                {t('contact.message')}
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                maxLength={BLUEPRINT_LIMITS.MESSAGE_BODY_MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14B8A6]"
              />
            </div>

            {statusMessage && (
              <div
                role="alert"
                className={`rounded-xl border px-4 py-3 text-sm ${
                  statusMessage.type === 'success'
                    ? 'border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="site-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] font-semibold text-sm disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {submitting ? t('contact.sending') : t('contact.send')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
