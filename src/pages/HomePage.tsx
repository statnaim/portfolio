import { ReactNode, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { trackPublicEvent } from '../services/analyticsService';
import {
  fetchPublicBlogs,
  fetchPublicCertificates,
  fetchPublicEducation,
  fetchPublicProjects,
  fetchPublicResearch,
  fetchPublicSkills,
} from '../services/portfolioService';
import {
  BlogArticle,
  CertificateItem,
  DEFAULT_EDUCATION,
  DEFAULT_SECTION_ORDER,
  DEFAULT_SKILLS,
  EducationItem,
  PortfolioSectionKey,
  ProjectItem,
  ResearchItem,
  SkillItem,
} from '../types/portfolio';
import { AboutSection } from '../components/portfolio/AboutSection';
import { BlogSection } from '../components/portfolio/BlogSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { EducationCertsSection } from '../components/portfolio/EducationCertsSection';
import { HeroSection } from '../components/portfolio/HeroSection';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { ResearchSection } from '../components/portfolio/ResearchSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';

export function HomePage() {
  const { isAdmin, analyticsConsent, settings } = useApp();
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [research, setResearch] = useState<ResearchItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>(DEFAULT_EDUCATION);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      try {
        const [s, p, r, e, c, b] = await Promise.all([
          fetchPublicSkills(),
          fetchPublicProjects(),
          fetchPublicResearch(),
          fetchPublicEducation(),
          fetchPublicCertificates(),
          fetchPublicBlogs(),
        ]);
        if (!active) return;
        setSkills(s);
        setProjects(p);
        setResearch(r);
        setEducation(e);
        setCertificates(c);
        setBlogs(b);
      } catch {
        // Keep factual defaults if Firestore fails
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAll();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (analyticsConsent === 'accepted') {
      void trackPublicEvent({
        eventType: 'page_view',
        page: '/',
        isAdminContext: isAdmin,
      });
    }
  }, [analyticsConsent, isAdmin]);

  const order: PortfolioSectionKey[] =
    settings.layout?.sectionOrder && settings.layout.sectionOrder.length > 0
      ? settings.layout.sectionOrder
      : DEFAULT_SECTION_ORDER;

  const visible = settings.layout?.visibleSections || ({} as Record<PortfolioSectionKey, boolean>);

  const renderSection = (key: PortfolioSectionKey): ReactNode => {
    if (visible[key] === false) return null;
    switch (key) {
      case 'about':
        return <AboutSection key="about" />;
      case 'skills':
        return <SkillsSection key="skills" skills={skills} loading={loading} />;
      case 'projects':
        return <ProjectsSection key="projects" projects={projects} loading={loading} />;
      case 'research':
        return <ResearchSection key="research" items={research} loading={loading} />;
      case 'education':
        return (
          <EducationCertsSection
            key="education"
            education={education}
            certificates={certificates}
            loading={loading}
          />
        );
      case 'blog':
        return <BlogSection key="blog" articles={blogs} loading={loading} />;
      case 'contact':
        return <ContactSection key="contact" />;
      default:
        return null;
    }
  };

  return (
    <main>
      <HeroSection />
      {order.map((secKey) => renderSection(secKey))}
    </main>
  );
}
