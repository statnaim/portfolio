import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  deleteCertificate,
  deleteEducation,
  deleteSkill,
  seedDefaultSkills,
  upsertCertificate,
  upsertEducation,
  upsertSkill,
} from '../../services/portfolioService';
import {
  CertificateItem,
  DEFAULT_SKILL_CATEGORIES,
  EducationItem,
  SkillItem,
} from '../../types/portfolio';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { FileUploadInput } from './FileUploadInput';

interface AdminEducationCertsProps {
  education: EducationItem[];
  certificates: CertificateItem[];
  skills: SkillItem[];
  onRefresh: () => Promise<void>;
}

type DeleteConfirmTarget =
  | { type: 'education'; item: EducationItem }
  | { type: 'certificate'; item: CertificateItem }
  | { type: 'skill'; item: SkillItem }
  | null;

export function AdminEducationCerts({
  education,
  certificates,
  skills,
  onRefresh,
}: AdminEducationCertsProps) {
  const { t, showToast } = useApp();

  const [eduForm, setEduForm] = useState<Partial<EducationItem> | null>(null);
  const [courseworkText, setCourseworkText] = useState('');

  const [certForm, setCertForm] = useState<Partial<CertificateItem> | null>(null);
  const [skillForm, setSkillForm] = useState<Partial<SkillItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget>(null);
  const [deleting, setDeleting] = useState(false);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_SKILL_CATEGORIES);
    skills.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [skills]);

  const saveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduForm || !eduForm.degree || !eduForm.department || !eduForm.institution) {
      showToast('Degree, department, and institution are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const coursework = courseworkText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      await upsertEducation({ ...eduForm, coursework });
      await onRefresh();
      setEduForm(null);
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm || !certForm.title || !certForm.issuer) {
      showToast('Certificate title and issuing organization are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await upsertCertificate(certForm);
      await onRefresh();
      setCertForm(null);
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillForm || !skillForm.name || !skillForm.category) {
      showToast('Skill name and category are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await upsertSkill(skillForm);
      await onRefresh();
      setSkillForm(null);
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSkills = async () => {
    setSaving(true);
    try {
      await seedDefaultSkills();
      await onRefresh();
      showToast('Default skills initialized in Firestore.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to initialize skills.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'education') {
        await deleteEducation(deleteTarget.item.id);
      } else if (deleteTarget.type === 'certificate') {
        await deleteCertificate(deleteTarget.item.id);
      } else {
        await deleteSkill(deleteTarget.item.id);
      }
      await onRefresh();
      showToast(t('admin.deleted'), 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Education Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Education Timeline ({education.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setEduForm({
                degree: '',
                degreeBn: '',
                department: 'Department of Statistics',
                departmentBn: 'পরিসংখ্যান বিভাগ',
                institution: 'Khulna University, Bangladesh',
                institutionBn: 'খুলনা বিশ্ববিদ্যালয়, বাংলাদেশ',
                startYear: '',
                endYear: '',
                description: '',
                descriptionBn: '',
                coursework: [],
                order: education.length + 1,
                published: true,
              });
              setCourseworkText('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Education
          </button>
        </div>

        {eduForm && (
          <form
            onSubmit={saveEducation}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Degree / Program (EN) *"
                value={eduForm.degree || ''}
                onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Degree / Program (BN)"
                value={eduForm.degreeBn || ''}
                onChange={(e) => setEduForm({ ...eduForm, degreeBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Department (EN) *"
                value={eduForm.department || ''}
                onChange={(e) => setEduForm({ ...eduForm, department: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Department (BN)"
                value={eduForm.departmentBn || ''}
                onChange={(e) => setEduForm({ ...eduForm, departmentBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Institution (EN) *"
                value={eduForm.institution || ''}
                onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Institution (BN)"
                value={eduForm.institutionBn || ''}
                onChange={(e) => setEduForm({ ...eduForm, institutionBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Start Year"
                value={eduForm.startYear || ''}
                onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="End / Expected"
                value={eduForm.endYear || ''}
                onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                rows={3}
                placeholder="Academic description (EN)"
                value={eduForm.description || ''}
                onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <textarea
                rows={3}
                placeholder="Academic description (BN)"
                value={eduForm.descriptionBn || ''}
                onChange={(e) => setEduForm({ ...eduForm, descriptionBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <input
              type="text"
              placeholder="Relevant coursework (comma separated)"
              value={courseworkText}
              onChange={(e) => setCourseworkText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs cursor-pointer"
              >
                {t('common.save')}
              </button>
              <button
                type="button"
                onClick={() => setEduForm(null)}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs cursor-pointer"
              >
                {t('common.cancel')}
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] divide-y divide-slate-200 dark:divide-slate-800">
          {education.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No custom education records in Firestore yet (public site shows the default Khulna University entry until you add or edit records here).
            </p>
          ) : (
            education.map((edu) => (
              <div key={edu.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">
                    {edu.degree}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {edu.department} · {edu.institution}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEduForm({ ...edu });
                      setCourseworkText(edu.coursework.join(', '));
                    }}
                    className="p-2 text-slate-500 hover:text-[#14B8A6] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'education', item: edu })}
                    className="p-2 text-slate-500 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Certifications Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Certifications ({certificates.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setCertForm({
                title: '',
                titleBn: '',
                issuer: '',
                issuerBn: '',
                date: '',
                imageUrl: '',
                pdfUrl: '',
                credentialUrl: '',
                published: true,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Certificate
          </button>
        </div>

        {certForm && (
          <form
            onSubmit={saveCertificate}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Certificate Title (EN) *"
                value={certForm.title || ''}
                onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Certificate Title (BN)"
                value={certForm.titleBn || ''}
                onChange={(e) => setCertForm({ ...certForm, titleBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Issuing Organization (EN) *"
                value={certForm.issuer || ''}
                onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Issuing Organization (BN)"
                value={certForm.issuerBn || ''}
                onChange={(e) => setCertForm({ ...certForm, issuerBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Completion Date"
                value={certForm.date || ''}
                onChange={(e) => setCertForm({ ...certForm, date: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="url"
                placeholder="Credential Verification URL"
                value={certForm.credentialUrl || ''}
                onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <FileUploadInput
              label="Certificate Image (optional)"
              value={certForm.imageUrl || ''}
              onChange={(url) => setCertForm({ ...certForm, imageUrl: url })}
              folder="certificates"
              accept="image/jpeg,image/png,image/webp"
            />

            <FileUploadInput
              label="Certificate PDF (optional)"
              value={certForm.pdfUrl || ''}
              onChange={(url) => setCertForm({ ...certForm, pdfUrl: url })}
              folder="certificates"
              accept="application/pdf"
            />

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs cursor-pointer"
              >
                {t('common.save')}
              </button>
              <button
                type="button"
                onClick={() => setCertForm(null)}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs cursor-pointer"
              >
                {t('common.cancel')}
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] divide-y divide-slate-200 dark:divide-slate-800">
          {certificates.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No certificates added yet.
            </p>
          ) : (
            certificates.map((cert) => (
              <div key={cert.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">
                    {cert.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {cert.issuer} {cert.date ? `· ${cert.date}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCertForm({ ...cert })}
                    className="p-2 text-slate-500 hover:text-[#14B8A6] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'certificate', item: cert })}
                    className="p-2 text-slate-500 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Skills Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Skills, Tools &amp; Categories ({skills.length})
          </h2>
          <div className="flex items-center gap-2">
            {skills.length === 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSeedSkills}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:border-[#14B8A6] cursor-pointer"
              >
                Import Default Skills List
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setSkillForm({
                  name: '',
                  nameBn: '',
                  category: 'Statistics',
                  categoryBn: 'পরিসংখ্যান',
                  proficiency: null,
                  showProficiency: false,
                  order: skills.length + 1,
                  published: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Skill / Tool
            </button>
          </div>
        </div>

        {skillForm && (
          <form
            onSubmit={saveSkill}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4"
          >
            <datalist id="skill-category-presets">
              {availableCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                required
                placeholder="Skill / Tool Name (EN) *"
                value={skillForm.name || ''}
                onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Skill / Tool Name (BN)"
                value={skillForm.nameBn || ''}
                onChange={(e) => setSkillForm({ ...skillForm, nameBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Proficiency (0-100, optional)"
                value={skillForm.proficiency ?? ''}
                onChange={(e) =>
                  setSkillForm({
                    ...skillForm,
                    proficiency: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm tabular-nums"
              />
              <input
                type="text"
                required
                list="skill-category-presets"
                placeholder="Category (pick or type new, e.g. Data Visualization) *"
                value={skillForm.category || ''}
                onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="text"
                placeholder="Category Name (BN)"
                value={skillForm.categoryBn || ''}
                onChange={(e) => setSkillForm({ ...skillForm, categoryBn: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
              <input
                type="number"
                min={0}
                max={9999}
                placeholder="Display Order"
                value={skillForm.order ?? 1}
                onChange={(e) => setSkillForm({ ...skillForm, order: Number(e.target.value) })}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm tabular-nums"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(skillForm.showProficiency)}
                onChange={(e) =>
                  setSkillForm({ ...skillForm, showProficiency: e.target.checked })
                }
              />
              <span>Show Proficiency Bar on Public Portfolio</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs cursor-pointer"
              >
                {t('common.save')}
              </button>
              <button
                type="button"
                onClick={() => setSkillForm(null)}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs cursor-pointer"
              >
                {t('common.cancel')}
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] divide-y divide-slate-200 dark:divide-slate-800">
          {skills.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No custom skills in Firestore yet. Click &ldquo;Import Default Skills List&rdquo; to edit or customize proficiency indicators.
            </p>
          ) : (
            skills.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">{s.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {s.category}
                    {s.showProficiency && s.proficiency !== null ? ` · ${s.proficiency}%` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSkillForm({ ...s })}
                    className="p-2 text-slate-500 hover:text-[#14B8A6] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'skill', item: s })}
                    className="p-2 text-slate-500 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={
          deleteTarget?.type === 'education'
            ? `Delete education entry "${deleteTarget.item.degree}"?`
            : deleteTarget?.type === 'certificate'
              ? `Delete certificate "${deleteTarget.item.title}"?`
              : `Delete skill "${deleteTarget?.item.name ?? ''}"?`
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
