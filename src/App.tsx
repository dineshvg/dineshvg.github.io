import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  Mail,
  ArrowUpRight,
  Sun,
  Moon,
  Boxes,
  KeyRound,
  ShieldCheck,
  Bot,
  Award,
  ChevronDown,
  Download,
  Sparkles,
  LayoutDashboard,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { content, type Experience, type Language, type Project, type Translations } from './content';
import { educationLogos, experienceLogos, isaqb, links, portrait } from './media';
import { GitHubIcon, LinkedInIcon } from './components/BrandIcons';
import { trackEvent } from './analytics';
import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';

type AppearanceMode = 'light' | 'dark';

const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* private mode: preference just isn't remembered */
    }
  },
};

const initialLanguage = (): Language => {
  const saved = storage.get('lang');
  if (saved === 'en' || saved === 'de') return saved;
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('de') ? 'de' : 'en';
};

const initialMode = (): AppearanceMode => {
  const saved = storage.get('mode');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

const projectIcon = (type: Project['iconType'], size = 18) => {
  const props = { size, strokeWidth: 1.75 };
  switch (type) {
    case 'kmp':
      return <Boxes {...props} />;
    case 'auth':
      return <KeyRound {...props} />;
    case 'ai':
      return <Bot {...props} />;
    case 'board':
      return <LayoutDashboard {...props} />;
    default:
      return <ShieldCheck {...props} />;
  }
};

/* ---------- Small building blocks ---------- */

const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={`font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] ${className}`}>{children}</span>
);

const Section: React.FC<{ id: string; index: string; title: string; children: React.ReactNode; className?: string }> = ({
  id,
  index,
  title,
  children,
  className = '',
}) => (
  <section id={id} className={`scroll-mt-24 py-14 md:py-20 ${className}`}>
    <motion.div {...reveal} className="mb-10 flex items-baseline gap-4 md:mb-12">
      <Eyebrow className="text-accent">{index}</Eyebrow>
      <h2 className="text-[1.75rem] font-semibold tracking-[-0.035em] md:text-[2.25rem]">{title}</h2>
    </motion.div>
    {children}
  </section>
);

const Tags: React.FC<{ tags: string[] }> = ({ tags }) => (
  <ul className="flex flex-wrap gap-1.5">
    {tags.map(tag => (
      <li key={tag} className="rounded-md border border-line bg-chip px-2 py-0.5 font-mono text-[11px] text-ink-2">
        {tag}
      </li>
    ))}
  </ul>
);

/** White tile so logos read the same in light and dark mode. */
const LogoTile: React.FC<{ src: string; alt: string }> = ({ src, alt }) => (
  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-white p-1">
    <img src={src} alt={alt} className="max-h-full max-w-full object-contain" loading="lazy" />
  </span>
);

const card = 'rounded-2xl border border-line bg-surface';

/* ---------- Work ---------- */

const FeaturedProject: React.FC<{ project: Project }> = ({ project }) => (
  <motion.article {...reveal} className={`${card} relative overflow-hidden p-6 md:col-span-2 md:p-9`}>
    <div aria-hidden className="hero-glow opacity-70" />
    <div className="relative grid gap-8 md:grid-cols-[1.25fr_1fr] md:gap-10">
      <div className="flex flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-ink">
            {projectIcon(project.iconType)}
          </span>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium text-accent">{project.badge}</span>
        </div>
        <h3 className="text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] md:text-[2rem]">{project.title}</h3>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-2">{project.description}</p>
        <ul className="mt-5 space-y-2">
          {project.highlights.map(h => (
            <li key={h} className="flex items-center gap-2.5 text-[14px] text-ink-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          <Tags tags={project.tags} />
        </div>
      </div>
      {project.callout && (
        <div className="flex flex-col justify-between rounded-xl border border-accent/25 bg-accent-soft/60 p-6">
          <div>
            <Eyebrow className="inline-flex items-center gap-1.5 text-accent">
              <Sparkles size={12} /> {project.callout.label}
            </Eyebrow>
            <h4 className="mt-3 text-[1.15rem] font-semibold tracking-[-0.02em]">{project.callout.title}</h4>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{project.callout.text}</p>
          </div>
          <div className="mt-6 border-t border-accent/20 pt-5">
            <p className="font-mono text-[1.65rem] font-medium tracking-[-0.03em] text-ink">{project.callout.metric}</p>
            <p className="text-[12.5px] text-muted">{project.callout.metricLabel}</p>
          </div>
        </div>
      )}
    </div>
  </motion.article>
);

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => (
  <motion.article
    {...reveal}
    className={`${card} group flex flex-col p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-card`}
  >
    <div className="mb-5 flex items-center justify-between">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-chip text-accent transition-colors group-hover:bg-accent group-hover:text-accent-ink">
        {projectIcon(project.iconType)}
      </span>
      <Eyebrow className="text-muted">{project.badge}</Eyebrow>
    </div>
    <h3 className="text-[1.15rem] font-semibold leading-snug tracking-[-0.02em]">{project.title}</h3>
    <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{project.description}</p>
    {project.highlights.length > 0 && (
      <ul className="mt-4 space-y-1.5">
        {project.highlights.map(h => (
          <li key={h} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink-2">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
            {h}
          </li>
        ))}
      </ul>
    )}
    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-6">
      <Tags tags={project.tags} />
      {project.link && (
        <a
          href={project.link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent(`project-${project.id}`)}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-ink transition-colors print-hidden"
        >
          {project.link.label}
          <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  </motion.article>
);

/* ---------- Experience ---------- */

const ExperienceRow: React.FC<{ exp: Experience; current: boolean }> = ({ exp, current }) => (
  <motion.li
    {...reveal}
    className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 py-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-x-5"
  >
    {experienceLogos[exp.id] ? <LogoTile src={experienceLogos[exp.id]} alt={exp.company} /> : <span />}
    <div className="min-w-0">
      <h3 className="flex flex-wrap items-center gap-x-2 text-[15.5px] font-semibold tracking-[-0.015em]">
        {exp.role}
        <span className="font-normal text-muted">· {exp.company}</span>
        {current && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />}
      </h3>
      <p className="mt-0.5 text-[14px] leading-relaxed text-ink-2">{exp.summary}</p>
    </div>
    <div className="col-start-2 font-mono text-[12px] text-muted sm:col-start-3 sm:text-right">
      {exp.period}
      <span className="hidden sm:block">{exp.location}</span>
    </div>
  </motion.li>
);

/* ---------- Chrome: controls, contact ---------- */

const Controls: React.FC<{
  lang: Language;
  setLang: (l: Language) => void;
  mode: AppearanceMode;
  setMode: (m: AppearanceMode) => void;
  label: string;
  downloadLabel: string;
  onDownload: () => void;
  isGeneratingPdf: boolean;
}> = ({ lang, setLang, mode, setMode, label, downloadLabel, onDownload, isGeneratingPdf }) => (
  <div className="flex items-center gap-1.5 print:hidden" data-html2canvas-ignore="true">
    <button
      onClick={onDownload}
      disabled={isGeneratingPdf}
      aria-label={downloadLabel}
      title={downloadLabel}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors ${
        isGeneratingPdf ? 'cursor-wait text-muted opacity-70' : 'text-ink-2 hover:border-accent hover:text-ink'
      }`}
    >
      <Download size={13} className={isGeneratingPdf ? 'animate-bounce' : ''} /> {isGeneratingPdf ? '...' : 'PDF'}
    </button>
    <div className="flex h-8 items-center rounded-full border border-line bg-surface p-0.5 font-mono text-[11px] font-medium">
      {(['en', 'de'] as const).map(l => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`h-full rounded-full px-2.5 uppercase tracking-wider transition-colors ${
            lang === l ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
    <button
      onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
      aria-label={label}
      className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:text-ink"
    >
      {mode === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
    </button>
  </div>
);

/** Availability badge doubles as a contact entry point: opens a small email / LinkedIn menu. */
const Availability: React.FC<{ text: string; labels: Translations['ui'] }> = ({ text, labels }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const mailto = `mailto:${links.email}?subject=${encodeURIComponent(labels.emailSubject)}`;
  const item = 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] text-ink hover:bg-chip transition-colors';

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-left text-[12.5px] font-medium leading-snug text-accent transition-colors hover:border-accent"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        {text}
        <ChevronDown size={13} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full z-30 mt-2 w-60 rounded-xl border border-line bg-surface p-1.5 shadow-card"
          >
            <a
              role="menuitem"
              href={mailto}
              className={item}
              onClick={() => {
                trackEvent('contact-badge-email');
                setOpen(false);
              }}
            >
              <Mail size={16} className="text-accent" /> {labels.contactEmail}
            </a>
            <a
              role="menuitem"
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={item}
              onClick={() => {
                trackEvent('contact-badge-linkedin');
                setOpen(false);
              }}
            >
              <LinkedInIcon size={15} className="text-accent" /> {labels.contactLinkedIn}
              <ArrowUpRight size={14} className="ml-auto text-muted" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const useActiveSection = (ids: string[]) => {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
};

/* ---------- Page ---------- */

const NAV_IDS = ['work', 'experience', 'skills', 'background', 'contact'] as const;

const App: React.FC = () => {
  const [lang, setLangState] = useState<Language>(initialLanguage);
  const [mode, setModeState] = useState<AppearanceMode>(initialMode);
  const active = useActiveSection(NAV_IDS as unknown as string[]);

  const setLang = (l: Language) => {
    setLangState(l);
    storage.set('lang', l);
  };
  const setMode = (m: AppearanceMode) => {
    setModeState(m);
    storage.set('mode', m);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = content[lang];
  const [featured, ...otherProjects] = t.projects;

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const generatePdf = async () => {
    // Capture the whole html element instead of body to avoid any bottom clipping
    const element = document.documentElement;
    setIsGeneratingPdf(true);
    try {
      document.body.classList.add('exporting-pdf');
      document.documentElement.classList.add('exporting-pdf');

      // Trigger all scroll animations by scrolling down then up
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise(r => setTimeout(r, 100));
      window.scrollTo(0, 0);

      // Give enough time for all layout shifts, CSS overrides, and fonts to settle
      await new Promise(r => setTimeout(r, 800));

      const imgWidth = document.documentElement.scrollWidth;
      const imgHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);

      const imgData = await toJpeg(element, {
        quality: 0.8,
        pixelRatio: 1.5,
        backgroundColor: mode === 'dark' ? '#08090a' : '#fafaf9',
        width: imgWidth,
        height: imgHeight,
        style: { transform: 'translate(0, 0)' },
        filter: node => !(node instanceof HTMLElement && node.hasAttribute('data-html2canvas-ignore')),
      });

      const pdf = new jsPDF({
        orientation: imgWidth > imgHeight ? 'l' : 'p',
        unit: 'px',
        format: [imgWidth, imgHeight],
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      pdf.save('Dinesh_Gangatharan_Resume.pdf');
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      document.body.classList.remove('exporting-pdf');
      document.documentElement.classList.remove('exporting-pdf');
      setIsGeneratingPdf(false);
    }
  };

  const wrap = 'mx-auto w-full max-w-[1120px] px-5 md:px-8';

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Top bar */}
      <header
        className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-xl print:hidden"
        data-html2canvas-ignore="true"
      >
        <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
          <a href="#top" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em]">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-mono text-[11px] text-paper">DG</span>
            <span className="hidden sm:inline">Dinesh Gangatharan</span>
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
            {NAV_IDS.map(id => (
              <a
                key={id}
                href={`#${id}`}
                className={`rounded-full px-3 py-1.5 text-[13.5px] transition-colors ${
                  active === id ? 'bg-chip text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {t.sections[id]}
              </a>
            ))}
            <a href="blog/index.html" className="rounded-full px-3 py-1.5 text-[13.5px] text-muted transition-colors hover:text-ink">
              Blog
            </a>
          </nav>
          <Controls
            lang={lang}
            setLang={setLang}
            mode={mode}
            setMode={setMode}
            label={t.ui.toggleTheme}
            downloadLabel={t.ui.downloadPdf}
            onDownload={generatePdf}
            isGeneratingPdf={isGeneratingPdf}
          />
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="hero-backdrop" />
        <div aria-hidden className="hero-glow" />
        <div className={`${wrap} relative grid items-center gap-10 pb-14 pt-12 md:grid-cols-[1fr_300px] md:gap-14 md:pb-20 md:pt-20 lg:grid-cols-[1fr_340px]`}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="print-hidden">
              <Availability text={t.hero.availability} labels={t.ui} />
            </div>
            <h1 className="text-balance mt-6 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[3.4rem] lg:text-[4.1rem]">
              {t.hero.headline}
            </h1>
            <p className="mt-6 max-w-[54ch] text-[16.5px] leading-relaxed text-ink-2 md:text-[17.5px]">
              <span className="font-semibold text-ink">Dinesh Gangatharan</span> · {t.hero.title}. {t.hero.intro}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-2.5 print-hidden">
              <a
                href={`mailto:${links.email}?subject=${encodeURIComponent(t.ui.emailSubject)}`}
                onClick={() => trackEvent('hero-email')}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-paper transition-opacity hover:opacity-85"
              >
                <Mail size={16} /> {t.ui.contactEmail}
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('social-linkedin')}
                aria-label="LinkedIn"
                className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:border-accent hover:text-accent"
              >
                <LinkedInIcon size={17} />
              </a>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('social-github')}
                aria-label="GitHub"
                className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:border-accent hover:text-accent"
              >
                <GitHubIcon size={17} />
              </a>
            </div>
          </motion.div>

          <motion.figure
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative mx-auto w-full max-w-[300px] md:max-w-none"
          >
            <img
              id="profile-photo"
              src={portrait}
              alt="Dinesh Gangatharan"
              className="aspect-[4/5] w-full rounded-3xl border border-line object-cover object-[50%_25%] shadow-card"
            />
            <figcaption className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-2xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-[12.5px] text-white backdrop-blur-md">
              <MapPin size={13} /> {t.ui.location}
            </figcaption>
          </motion.figure>
        </div>

        {/* Key numbers */}
        <div className={`${wrap} relative pb-12 md:pb-16`}>
          <dl className={`${card} grid grid-cols-2 overflow-hidden md:grid-cols-4`}>
            {t.stats.map((s, i) => (
              <div
                key={s.label}
                className={`flex flex-col-reverse gap-1.5 border-line p-5 md:p-6 ${i % 2 === 1 ? 'border-l' : ''} ${
                  i >= 2 ? 'border-t md:border-t-0' : ''
                } ${i === 2 ? 'md:border-l' : ''}`}
              >
                <dt className="text-[13px] leading-snug text-muted">{s.label}</dt>
                <dd className="text-[1.75rem] font-semibold leading-none tracking-[-0.04em] md:text-[2rem]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <main className={wrap}>
        <Section id="work" index="01" title={t.sections.work}>
          <div className="grid items-stretch gap-4 md:grid-cols-2">
            <FeaturedProject project={featured} />
            {otherProjects.map(p => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </Section>

        <Section id="experience" index="02" title={t.sections.experience} className="border-t border-line">
          <ol className="divide-y divide-line border-y border-line">
            {t.experience.map((exp, i) => (
              <ExperienceRow key={exp.id} exp={exp} current={i === 0} />
            ))}
          </ol>
        </Section>

        <Section id="skills" index="03" title={t.sections.skills} className="border-t border-line">
          <motion.div {...reveal} className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {t.skills.map(cat => (
              <div key={cat.title} className={`${card} p-5`}>
                <Eyebrow className="text-muted">{cat.title}</Eyebrow>
                <ul className="mt-4 space-y-2">
                  {cat.skills.map(skill => (
                    <li key={skill} className="text-[14.5px] text-ink">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </motion.div>
        </Section>

        <Section id="background" index="04" title={t.sections.background} className="border-t border-line">
          <div className="grid gap-4 md:grid-cols-3">
            <motion.div {...reveal} className={`${card} p-6`}>
              <Eyebrow className="text-muted">{t.ui.education}</Eyebrow>
              <ul className="mt-5 space-y-5">
                {t.education.map((edu, i) => (
                  <li key={edu.degree} className="flex items-start gap-3.5">
                    {educationLogos[i] && <LogoTile src={educationLogos[i]} alt={edu.school} />}
                    <div className="min-w-0">
                      <h3 className="text-[14.5px] font-semibold leading-snug tracking-[-0.01em]">{edu.degree}</h3>
                      <p className="text-[13px] text-muted">
                        {edu.school} · {edu.period}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.a
              {...reveal}
              href={links.certificate}
              target="_blank"
              rel="noopener noreferrer"
              className={`${card} group flex flex-col justify-between gap-6 p-6 transition-colors hover:border-accent/50`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Eyebrow className="inline-flex items-center gap-1.5 text-muted">
                    <Award size={12} /> {t.ui.certification}
                  </Eyebrow>
                  <h3 className="mt-4 text-[1.25rem] font-semibold tracking-[-0.02em]">iSAQB CPSA-F</h3>
                  <p className="mt-1 text-[13px] leading-snug text-muted">{t.ui.certificationName}</p>
                </div>
                <img src={isaqb} alt="iSAQB CPSA-F badge" className="h-16 w-16 shrink-0" loading="lazy" />
              </div>
              <span className="inline-flex items-center gap-1 text-[13px] font-medium text-accent print-hidden">
                {t.ui.viewCertificate}
                <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </motion.a>

            <motion.div {...reveal} className={`${card} p-6`}>
              <Eyebrow className="text-muted">{t.ui.languages}</Eyebrow>
              <ul className="mt-5 space-y-4">
                {t.languages.map(l => (
                  <li key={l.name} className="flex items-baseline justify-between border-b border-line pb-3 last:border-0">
                    <span className="text-[1.2rem] font-semibold tracking-[-0.02em]">{l.name}</span>
                    <span className="font-mono text-[12px] text-muted">{l.level}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </Section>

        <section id="contact" className="scroll-mt-24 pb-12 print-hidden">
          <motion.div {...reveal} className="relative overflow-hidden rounded-3xl bg-ink p-8 text-paper md:p-14">
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-accent opacity-30 blur-3xl"
            />
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <Eyebrow className="opacity-60">05 · {t.sections.contact}</Eyebrow>
                <p className="text-balance mt-4 max-w-[20ch] text-[2rem] font-semibold leading-[1.05] tracking-[-0.04em] md:text-[3rem]">
                  {t.ui.contactTitle}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={`mailto:${links.email}?subject=${encodeURIComponent(t.ui.emailSubject)}`}
                  onClick={() => trackEvent('contact-panel-email')}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-paper px-6 text-[14.5px] font-medium text-ink transition-opacity hover:opacity-90"
                >
                  <Mail size={16} /> {t.ui.contactEmail}
                </a>
                <a
                  href={links.linkedin}
                  onClick={() => trackEvent('contact-panel-linkedin')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-current/25 px-6 text-[14.5px] transition-colors hover:border-current/60"
                >
                  <LinkedInIcon size={15} /> {t.ui.contactLinkedIn}
                </a>
              </div>
            </div>
          </motion.div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-line py-8 text-[12.5px] text-muted sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} Dinesh Gangatharan · {t.ui.footer}
          </span>
          <span className="flex gap-5 print-hidden">
            <a href="blog/index.html" className="transition-colors hover:text-ink">
              Blog
            </a>
            <a href="#top" className="transition-colors hover:text-ink">
              ↑ Top
            </a>
          </span>
        </footer>
      </main>
    </div>
  );
};

export default App;
