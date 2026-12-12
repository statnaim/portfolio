import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import {
  AnalyticsEvent,
  BlogArticle,
  BlogStatus,
  BLUEPRINT_LIMITS,
  CertificateItem,
  ContactMessage,
  DEFAULT_DESIGN,
  DEFAULT_EDUCATION,
  DEFAULT_LAYOUT,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
  EducationItem,
  MediaAsset,
  PortfolioProfile,
  ProjectItem,
  PublishWorkflowStatus,
  ResearchItem,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';
import { clampString, sanitizeUrlOrEmpty, slugify } from '../utils/validation';
import {
  deleteStorageFile,
  StorageFolder,
  uploadPortfolioFileDetailed,
} from './storageService';

// ------------------------------------------------------------------
// Admin Authorization Check
// ------------------------------------------------------------------
export async function checkIsAdminUser(
  uid: string,
  email: string | null,
  emailVerified: boolean,
): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (snap.exists() && snap.data()?.role === 'admin') {
      return true;
    }
    if (email) {
      return await ensureAdminAllowlistRecord(uid, email);
    }
    return false;
  } catch {
    return false;
  }
}

export async function ensureAdminAllowlistRecord(uid: string, email: string): Promise<boolean> {
  try {
    const ref = doc(db, 'admins', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data()?.role === 'admin';
    }
    await setDoc(ref, {
      uid,
      email: clampString(email, 150),
      role: 'admin',
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------
// Media Library (Firestore + Firebase Storage)
// ------------------------------------------------------------------
export async function fetchAllMediaAdmin(): Promise<MediaAsset[]> {
  const path = 'media';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as MediaAsset), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function uploadAndRegisterMedia(
  file: File,
  folder: StorageFolder,
  onProgress?: (percent: number) => void,
): Promise<MediaAsset> {
  const uploaded = await uploadPortfolioFileDetailed(file, folder, onProgress);
  const docRef = doc(collection(db, 'media'));
  const path = `media/${docRef.id}`;
  const payload = {
    name: clampString(uploaded.name, 180) || 'asset',
    url: sanitizeUrlOrEmpty(uploaded.url, 600),
    storagePath: clampString(uploaded.storagePath, 300),
    mimeType: clampString(uploaded.mimeType, 80) || 'application/octet-stream',
    sizeBytes: uploaded.sizeBytes,
    folder: uploaded.folder,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function replaceMediaAsset(
  existingAsset: MediaAsset,
  newFile: File,
  onProgress?: (percent: number) => void,
): Promise<MediaAsset> {
  const folder = (existingAsset.folder as StorageFolder) || 'media';
  const uploaded = await uploadPortfolioFileDetailed(newFile, folder, onProgress);
  if (existingAsset.storagePath) {
    await deleteStorageFile(existingAsset.storagePath).catch(() => {});
  }
  const path = `media/${existingAsset.id}`;
  const patch = {
    name: clampString(uploaded.name, 180) || existingAsset.name,
    url: sanitizeUrlOrEmpty(uploaded.url, 600),
    storagePath: clampString(uploaded.storagePath, 300),
    mimeType: clampString(uploaded.mimeType, 80),
    sizeBytes: uploaded.sizeBytes,
    folder,
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'media', existingAsset.id), patch);
    return {
      ...existingAsset,
      ...patch,
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  if (asset.storagePath) {
    await deleteStorageFile(asset.storagePath).catch(() => {});
  }
  const path = `media/${asset.id}`;
  try {
    await deleteDoc(doc(db, 'media', asset.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Profile & Site Settings
// ------------------------------------------------------------------
export async function fetchPublicProfile(): Promise<PortfolioProfile> {
  const path = 'profile/main';
  try {
    const snap = await getDoc(doc(db, 'profile', 'main'));
    if (!snap.exists()) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(snap.data() as Partial<PortfolioProfile>), id: snap.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveProfile(input: Partial<PortfolioProfile>): Promise<void> {
  const path = 'profile/main';
  const payload = {
    name: clampString(input.name || DEFAULT_PROFILE.name, BLUEPRINT_LIMITS.NAME_MAX),
    nameBn: clampString(input.nameBn ?? '', 100),
    title: clampString(input.title || DEFAULT_PROFILE.title, 140),
    titleBn: clampString(input.titleBn ?? '', 180),
    tagline: clampString(input.tagline || DEFAULT_PROFILE.tagline, BLUEPRINT_LIMITS.TAGLINE_MAX),
    taglineBn: clampString(input.taglineBn ?? '', 300),
    intro: clampString(input.intro ?? '', BLUEPRINT_LIMITS.INTRO_MAX),
    introBn: clampString(input.introBn ?? '', 800),
    bio: clampString(input.bio ?? '', BLUEPRINT_LIMITS.BIO_MAX),
    bioBn: clampString(input.bioBn ?? '', 4000),
    academicBackground: clampString(input.academicBackground ?? '', 1500),
    academicBackgroundBn: clampString(input.academicBackgroundBn ?? '', 2000),
    careerObjectives: clampString(input.careerObjectives ?? '', 1500),
    careerObjectivesBn: clampString(input.careerObjectivesBn ?? '', 2000),
    researchInterests: clampString(input.researchInterests ?? '', 1000),
    researchInterestsBn: clampString(input.researchInterestsBn ?? '', 1500),
    strengths: clampString(input.strengths ?? '', 1000),
    strengthsBn: clampString(input.strengthsBn ?? '', 1500),
    profileImage: sanitizeUrlOrEmpty(input.profileImage, 600),
    heroBgImage: sanitizeUrlOrEmpty(input.heroBgImage, 600),
    email: clampString(input.email ?? '', 150),
    phone: clampString(input.phone ?? '', 40),
    whatsapp: clampString(input.whatsapp ?? '', 60),
    linkedinUrl: sanitizeUrlOrEmpty(input.linkedinUrl, 300),
    githubUrl: sanitizeUrlOrEmpty(input.githubUrl, 300),
    cvUrl: sanitizeUrlOrEmpty(input.cvUrl, 600),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'profile', 'main'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    const raw = snap.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...raw,
      id: snap.id,
      design: { ...DEFAULT_DESIGN, ...(raw.design || {}) },
      contentOverrides: { ...(raw.contentOverrides || {}) },
      layout: {
        ...DEFAULT_LAYOUT,
        ...(raw.layout || {}),
        visibleSections: {
          ...DEFAULT_LAYOUT.visibleSections,
          ...(raw.layout?.visibleSections || {}),
        },
        sectionOrder:
          Array.isArray(raw.layout?.sectionOrder) && raw.layout.sectionOrder.length > 0
            ? raw.layout.sectionOrder
            : DEFAULT_LAYOUT.sectionOrder,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSettings(input: Partial<SiteSettings>): Promise<void> {
  const path = 'settings/site';

  const sanitizedOverrides: Record<string, string> = {};
  if (input.contentOverrides) {
    for (const [key, val] of Object.entries(input.contentOverrides).slice(0, 60)) {
      if (typeof val === 'string' && val.trim()) {
        sanitizedOverrides[clampString(key, 60)] = clampString(val, 600);
      }
    }
  }

  const design = {
    ...DEFAULT_DESIGN,
    ...(input.design || {}),
  };

  const layout = {
    ...DEFAULT_LAYOUT,
    ...(input.layout || {}),
    visibleSections: {
      ...DEFAULT_LAYOUT.visibleSections,
      ...(input.layout?.visibleSections || {}),
    },
    sectionOrder:
      input.layout?.sectionOrder && input.layout.sectionOrder.length > 0
        ? input.layout.sectionOrder
        : DEFAULT_LAYOUT.sectionOrder,
    projectGridCols: input.layout?.projectGridCols === 2 ? 2 : 3,
  };

  const payload = {
    defaultTheme: input.defaultTheme === 'light' ? 'light' : 'dark',
    defaultLanguage: input.defaultLanguage === 'bn' ? 'bn' : 'en',
    seoTitle: clampString(input.seoTitle || DEFAULT_SETTINGS.seoTitle, 120),
    seoDescription: clampString(input.seoDescription || DEFAULT_SETTINGS.seoDescription, 260),
    canonicalUrl: sanitizeUrlOrEmpty(input.canonicalUrl, 300),
    customDomain: clampString(input.customDomain ?? '', 160),
    ogImageUrl: sanitizeUrlOrEmpty(input.ogImageUrl, 500),
    design,
    contentOverrides: sanitizedOverrides,
    layout,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'site'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetSiteSettingsToDefaults(): Promise<void> {
  await saveSiteSettings(DEFAULT_SETTINGS);
}

// ------------------------------------------------------------------
// Skills
// ------------------------------------------------------------------
export async function fetchPublicSkills(): Promise<SkillItem[]> {
  const path = 'skills';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SKILLS;
    return snap.docs
      .map((d) => ({ ...(d.data() as SkillItem), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllSkillsAdmin(): Promise<SkillItem[]> {
  const path = 'skills';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as SkillItem), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertSkill(item: Partial<SkillItem> & { id?: string }): Promise<string> {
  const isNew = !item.id;
  const docId = item.id || doc(collection(db, 'skills')).id;
  const path = `skills/${docId}`;
  const baseFields = {
    name: clampString(item.name ?? '', 80),
    nameBn: clampString(item.nameBn ?? '', 100),
    category: clampString(item.category || 'Statistics', 60) || 'Statistics',
    categoryBn: clampString(item.categoryBn ?? '', 80),
    proficiency:
      item.proficiency === null || item.proficiency === undefined || Number.isNaN(Number(item.proficiency))
        ? null
        : Math.max(0, Math.min(100, Number(item.proficiency))),
    showProficiency: Boolean(item.showProficiency),
    order: Math.max(0, Math.min(9999, Number(item.order ?? 1))),
    published: item.published ?? true,
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'skills', docId), { ...baseFields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'skills', docId), baseFields);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  const path = `skills/${id}`;
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultSkills(): Promise<void> {
  for (const s of DEFAULT_SKILLS) {
    await setDoc(doc(db, 'skills', s.id), {
      name: s.name,
      nameBn: s.nameBn || '',
      category: s.category,
      categoryBn: s.categoryBn || '',
      proficiency: s.proficiency,
      showProficiency: s.showProficiency,
      order: s.order,
      published: s.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

// ------------------------------------------------------------------
// Projects
// ------------------------------------------------------------------
export async function fetchPublicProjects(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ProjectItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProjectsAdmin(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ProjectItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertProject(item: Partial<ProjectItem> & { id?: string }): Promise<string> {
  const isNew = !item.id;
  const docId = item.id || doc(collection(db, 'projects')).id;
  const path = `projects/${docId}`;
  const cleanTools = (item.tools || [])
    .map((t) => clampString(t, 50))
    .filter(Boolean)
    .slice(0, 15);
  const title = clampString(item.title ?? '', 160);
  const status: PublishWorkflowStatus =
    item.status === 'published' || item.status === 'draft' || item.status === 'unpublished'
      ? item.status
      : item.published === false
        ? 'unpublished'
        : 'published';
  const baseFields = {
    title,
    titleBn: clampString(item.titleBn ?? '', 200),
    slug: slugify(item.slug || title),
    description: clampString(item.description ?? '', 600),
    descriptionBn: clampString(item.descriptionBn ?? '', 800),
    problem: clampString(item.problem ?? '', 2500),
    problemBn: clampString(item.problemBn ?? '', 3000),
    solution: clampString(item.solution ?? '', 2500),
    solutionBn: clampString(item.solutionBn ?? '', 3000),
    results: clampString(item.results ?? '', 2500),
    resultsBn: clampString(item.resultsBn ?? '', 3000),
    tools: cleanTools,
    category: item.category || 'Data Analysis',
    projectDate: clampString(item.projectDate ?? '', 40),
    imageUrl: sanitizeUrlOrEmpty(item.imageUrl, 600),
    demoUrl: sanitizeUrlOrEmpty(item.demoUrl, 500),
    sourceUrl: sanitizeUrlOrEmpty(item.sourceUrl, 500),
    featured: Boolean(item.featured),
    status,
    published: status === 'published',
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'projects', docId), { ...baseFields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'projects', docId), baseFields);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Research
// ------------------------------------------------------------------
export async function fetchPublicResearch(): Promise<ResearchItem[]> {
  const path = 'research';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ResearchItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllResearchAdmin(): Promise<ResearchItem[]> {
  const path = 'research';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ResearchItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertResearch(item: Partial<ResearchItem> & { id?: string }): Promise<string> {
  const isNew = !item.id;
  const docId = item.id || doc(collection(db, 'research')).id;
  const path = `research/${docId}`;
  const cleanKeywords = (item.keywords || [])
    .map((k) => clampString(k, 60))
    .filter(Boolean)
    .slice(0, 12);
  const cleanRefs = (item.references || [])
    .filter((r) => r && r.label && r.label.trim())
    .slice(0, 30)
    .map((r) => ({
      label: clampString(r.label, 300),
      url: sanitizeUrlOrEmpty(r.url, 500),
    }));

  const baseFields = {
    title: clampString(item.title ?? '', 240),
    titleBn: clampString(item.titleBn ?? '', 280),
    abstract: clampString(item.abstract ?? '', 5000),
    abstractBn: clampString(item.abstractBn ?? '', 6000),
    authors: clampString(item.authors ?? 'NAIM', 300),
    category: clampString(item.category ?? 'Statistics', 80),
    publicationDate: clampString(item.publicationDate ?? '', 40),
    publicationName: clampString(item.publicationName ?? '', 200),
    doi: clampString(item.doi ?? '', 120),
    publicationUrl: sanitizeUrlOrEmpty(item.publicationUrl, 500),
    pdfUrl: sanitizeUrlOrEmpty(item.pdfUrl, 600),
    keywords: cleanKeywords,
    references: cleanRefs,
    status: item.status || 'Working Paper',
    published: item.published ?? true,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'research', docId), { ...baseFields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'research', docId), baseFields);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteResearch(id: string): Promise<void> {
  const path = `research/${id}`;
  try {
    await deleteDoc(doc(db, 'research', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Blog Articles
// ------------------------------------------------------------------
export async function fetchPublicBlogs(): Promise<BlogArticle[]> {
  const path = 'blogs';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as BlogArticle), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBlogsAdmin(): Promise<BlogArticle[]> {
  const path = 'blogs';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as BlogArticle), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertBlog(item: Partial<BlogArticle> & { id?: string }): Promise<string> {
  const isNew = !item.id;
  const docId = item.id || doc(collection(db, 'blogs')).id;
  const path = `blogs/${docId}`;
  const title = clampString(item.title ?? '', 200);
  const content = clampString(item.content ?? '', 25000);
  const cleanTags = (item.tags || [])
    .map((t) => clampString(t, 50))
    .filter(Boolean)
    .slice(0, 12);
  const status: BlogStatus =
    item.status === 'published' || item.status === 'unpublished' ? item.status : 'draft';
  const baseFields: Record<string, unknown> = {
    title,
    titleBn: clampString(item.titleBn ?? '', 240),
    slug: slugify(item.slug || title),
    excerpt: clampString(item.excerpt ?? '', 600),
    excerptBn: clampString(item.excerptBn ?? '', 800),
    content,
    contentBn: clampString(item.contentBn ?? '', 30000),
    coverImage: sanitizeUrlOrEmpty(item.coverImage, 600),
    category: clampString(item.category ?? 'Statistics', 80),
    tags: cleanTags,
    readingTimeMinutes: Math.max(1, Math.min(180, Number(item.readingTimeMinutes || 1))),
    status,
    featured: Boolean(item.featured),
    publishedAt: status === 'published' ? (item.publishedAt || serverTimestamp()) : null,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'blogs', docId), { ...baseFields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'blogs', docId), baseFields);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteBlog(id: string): Promise<void> {
  const path = `blogs/${id}`;
  try {
    await deleteDoc(doc(db, 'blogs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Education & Certificates
// ------------------------------------------------------------------
export async function fetchPublicEducation(): Promise<EducationItem[]> {
  const path = 'education';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_EDUCATION;
    return snap.docs
      .map((d) => ({ ...(d.data() as EducationItem), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllEducationAdmin(): Promise<EducationItem[]> {
  const path = 'education';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as EducationItem), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertEducation(item: Partial<EducationItem> & { id?: string }): Promise<string> {
  const isNew = !item.id;
  const docId = item.id || doc(collection(db, 'education')).id;
  const path = `education/${docId}`;
  const cleanCoursework = (item.coursework || [])
    .map((c) => clampString(c, 120))
    .filter(Boolean)
    .slice(0, 20);
  const baseFields = {
    degree: clampString(item.degree ?? '', 160),
    degreeBn: clampString(item.degreeBn ?? '', 200),
    department: clampString(item.department ?? '', 160),
    departmentBn: clampString(item.departmentBn ?? '', 200),
    institution: clampString(item.institution ?? '', 180),
    institutionBn: clampString(item.institutionBn ?? '', 220),
    startYear: clampString(item.startYear ?? '', 30),
    endYear: clampString(item.endYear ?? '', 40),
    description: clampString(item.description ?? '', 1500),
    descriptionBn: clampString(item.descriptionBn ?? '', 2000),
    coursework: cleanCoursework,
    order: Math.max(0, Math.min(9999, Number(item.order ?? 1))),
    published: item.published ?? true,
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'education', docId), { ...baseFields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'education', docId), baseFields);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteEducation(id: string): Promise<void> {
  const path = `education/${id}`;
  try {
    await deleteDoc(doc(db, 'education', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicCertificates(): Promise<CertificateItem[]> {
  const path = 'certificates';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as CertificateItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllCertificatesAdmin(): Promise<CertificateItem[]> {
  const path = 'certificates';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as CertificateItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCertificate(item: Partial<CertificateItem> & { id?: string }): Promise<string> {
  const isNew = !item.id;
  const docId = item.id || doc(collection(db, 'certificates')).id;
  const path = `certificates/${docId}`;
  const baseFields = {
    title: clampString(item.title ?? '', 180),
    titleBn: clampString(item.titleBn ?? '', 220),
    issuer: clampString(item.issuer ?? '', 160),
    issuerBn: clampString(item.issuerBn ?? '', 200),
    date: clampString(item.date ?? '', 40),
    imageUrl: sanitizeUrlOrEmpty(item.imageUrl, 600),
    pdfUrl: sanitizeUrlOrEmpty(item.pdfUrl, 600),
    credentialUrl: sanitizeUrlOrEmpty(item.credentialUrl, 500),
    published: item.published ?? true,
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'certificates', docId), { ...baseFields, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'certificates', docId), baseFields);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCertificate(id: string): Promise<void> {
  const path = `certificates/${id}`;
  try {
    await deleteDoc(doc(db, 'certificates', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Contact Messages
// ------------------------------------------------------------------
export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const path = 'messages';
  const payload = {
    name: clampString(input.name, BLUEPRINT_LIMITS.MESSAGE_NAME_MAX),
    email: clampString(input.email, BLUEPRINT_LIMITS.MESSAGE_EMAIL_MAX),
    subject: clampString(input.subject, BLUEPRINT_LIMITS.MESSAGE_SUBJECT_MAX),
    message: clampString(input.message, BLUEPRINT_LIMITS.MESSAGE_BODY_MAX),
    read: false,
    createdAt: serverTimestamp(),
  };
  try {
    await addDoc(collection(db, path), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ContactMessage), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setMessageReadStatus(msg: ContactMessage, read: boolean): Promise<void> {
  const path = `messages/${msg.id}`;
  try {
    await updateDoc(doc(db, 'messages', msg.id), {
      read,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessage(id: string): Promise<void> {
  const path = `messages/${id}`;
  try {
    await deleteDoc(doc(db, 'messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Analytics Queries (Admin Read Only)
// ------------------------------------------------------------------
export async function fetchAnalyticsEventsAdmin(): Promise<AnalyticsEvent[]> {
  const path = 'analytics';
  try {
    const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as AnalyticsEvent), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
