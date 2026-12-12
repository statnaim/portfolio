import { Award, ExternalLink, FileText, GraduationCap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CertificateItem, EducationItem } from '../../types/portfolio';
import { isSafeUrl } from '../../utils/validation';
import { SafeImage } from '../common/SafeImage';

interface EducationCertsSectionProps {
  education: EducationItem[];
  certificates: CertificateItem[];
  loading: boolean;
}

export function EducationCertsSection({
  education,
  certificates,
  loading,
}: EducationCertsSectionProps) {
  const { lang, t } = useApp();

  return (
    <section
      id="education"
      className="site-section border-b border-slate-200 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Education Timeline */}
        <div>
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
              {t('education.heading')}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('education.subheading')}
            </p>
          </div>

          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-6">
            {t('education.timelineTitle')}
          </h3>

          {loading ? (
            <div className="h-44 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] animate-pulse" />
          ) : (
            <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-200 dark:before:bg-slate-800">
              {education.map((edu) => {
                const degree = lang === 'bn' && edu.degreeBn ? edu.degreeBn : edu.degree;
                const dept = lang === 'bn' && edu.departmentBn ? edu.departmentBn : edu.department;
                const inst =
                  lang === 'bn' && edu.institutionBn ? edu.institutionBn : edu.institution;
                const desc =
                  lang === 'bn' && edu.descriptionBn ? edu.descriptionBn : edu.description;

                return (
                  <div key={edu.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-6 sm:-left-8 top-6 w-5 h-5 rounded-full border-2 border-[#14B8A6] bg-[#F8FAFC] dark:bg-[#0B1220] flex items-center justify-center"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#14B8A6]" />
                    </span>

                    <div className="site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                        <GraduationCap className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
                        <span>{inst}</span>
                        {(edu.startYear || edu.endYear) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {[edu.startYear, edu.endYear].filter(Boolean).join(' – ')}
                            </span>
                          </>
                        )}
                      </div>

                      <h4 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-1">
                        {degree}
                      </h4>
                      <p className="text-sm font-medium text-[#0F766E] dark:text-[#14B8A6] mb-3">
                        {dept}
                      </p>

                      {desc && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                          {desc}
                        </p>
                      )}

                      {edu.coursework.length > 0 && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 mr-2">
                            {t('education.coursework')}:
                          </span>
                          <span className="text-xs text-slate-600 dark:text-slate-400">
                            {edu.coursework.join(' · ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Certifications */}
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-6">
            {t('certs.title')}
          </h3>

          {certificates.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-9 text-center">
              <Award className="w-8 h-8 text-[#14B8A6] mx-auto mb-3 opacity-85" aria-hidden="true" />
              <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1.5">
                {t('certs.emptyTitle')}
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {t('certs.emptyBody')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((cert) => {
                const title = lang === 'bn' && cert.titleBn ? cert.titleBn : cert.title;
                const issuer = lang === 'bn' && cert.issuerBn ? cert.issuerBn : cert.issuer;

                return (
                  <article
                    key={cert.id}
                    className="site-card flex flex-col border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden"
                  >
                    {isSafeUrl(cert.imageUrl) && (
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800">
                        <SafeImage
                          src={cert.imageUrl}
                          alt={title}
                          fallbackTitle={title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6 flex flex-col flex-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                        <span>{issuer}</span>
                        {cert.date && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="tabular-nums">{cert.date}</span>
                          </>
                        )}
                      </div>
                      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
                        {title}
                      </h4>

                      <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-4">
                        {isSafeUrl(cert.credentialUrl) && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14B8A6] hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            {t('certs.viewCredential')}
                          </a>
                        )}
                        {isSafeUrl(cert.pdfUrl) && (
                          <a
                            href={cert.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                            {t('certs.downloadPdf')}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
