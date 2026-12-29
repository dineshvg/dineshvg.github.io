export type Language = 'en' | 'de';

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
}

export interface Project {
  id: string;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
  tags: string[];
  iconType: 'kmp' | 'auth' | 'ehealth' | 'ai' | 'board';
  link?: { label: string; url: string };
  callout?: { label: string; title: string; text: string; metric: string; metricLabel: string };
}

export interface Translations {
  hero: {
    title: string;
    headline: string;
    intro: string;
    availability: string;
  };
  sections: {
    work: string;
    experience: string;
    skills: string;
    background: string;
    contact: string;
  };
  projects: Project[];
  experience: Experience[];
  education: { degree: string; school: string; period: string }[];
  skills: { title: string; skills: string[] }[];
  languages: { name: string; level: string }[];
  stats: { value: string; label: string }[];
  ui: {
    education: string;
    certification: string;
    certificationName: string;
    languages: string;
    viewCertificate: string;
    contactTitle: string;
    contactEmail: string;
    contactLinkedIn: string;
    emailSubject: string;
    downloadPdf: string;
    toggleTheme: string;
    footer: string;
    location: string;
  };
}

export const content: Record<Language, Translations> = {
  en: {
    hero: {
      title: 'Software Architect & Lead Android Developer',
      headline: "Secure mobile apps for Germany's digital health system.",
      intro:
        'I lead the Android architecture of the E-Rezept app at gematik and design the PoPP Kotlin Multiplatform SDK for health insurance apps.',
      availability: 'Available for new opportunities',
    },
    sections: {
      work: 'Selected work',
      experience: 'Experience',
      skills: 'Skills',
      background: 'Background',
      contact: 'Contact',
    },
    projects: [
      {
        id: 'e-rezept-app',
        title: 'E-Rezept app & Push-Gateway',
        badge: '2M+ users',
        description:
          "Android architecture and releases for Germany's official e-prescription app, plus the Push-Gateway backend that delivers its notifications.",
        iconType: 'ehealth',
        highlights: [
          'Play Store rating raised from 2.0 to 4.2+',
          'Secure app-to-app handover and push delivery',
          'Modular Kotlin and shared CI/CD plugins',
        ],
        callout: {
          label: 'AI work',
          title: 'AI-driven end-to-end testing',
          text: 'One chat with an AI agent plays doctor, patient and pharmacy, and walks a prescription through its whole journey.',
          metric: '15 min → 30 s',
          metricLabel: 'per test case',
        },
        tags: ['Android', 'Kotlin', 'FHIR', 'FCM', 'MCP'],
      },
      {
        id: 'popp-sdk',
        title: 'PoPP Mobile SDK',
        badge: 'Kotlin Multiplatform',
        description:
          "Lets health insurance apps prove a patient's presence with an NFC health card, on Android, iOS and desktop.",
        iconType: 'kmp',
        highlights: [],
        tags: ['KMP', 'NFC · PACE', 'ZETA Zero-Trust'],
      },
      {
        id: 'app-to-app-auth',
        title: 'App-to-app sign-in',
        badge: 'Auth',
        description:
          'An offline test setup for sign-in between health apps: a mock identity provider in Docker, no smartcard needed.',
        iconType: 'auth',
        highlights: [],
        tags: ['Ktor', 'OIDC · PKCE', 'Docker'],
      },
      {
        id: 'glasgang',
        title: 'Glasgang',
        badge: 'Side project',
        description:
          'AI agents test mobile apps from plain-English tests on Android, emulators and the iOS Simulator. The device checks the result, not the model.',
        iconType: 'ai',
        highlights: [
          'Record once, replay with no model and no tokens',
          'Any AI agent can drive the phone over MCP',
          'Accessibility audits with real TalkBack',
        ],
        tags: ['Kotlin', 'MCP', 'Android · iOS', 'React Native'],
        link: { label: 'Blog post', url: 'blog/tests-in-plain-english.html' },
      },
      {
        id: 'agent-board',
        title: 'Agent Board',
        badge: 'Open source',
        description:
          'A local hub where coding agents share tasks, locks and messages over CLI and MCP, with a web console.',
        iconType: 'board',
        highlights: [
          'Agents hand work over when they hit their usage limit',
          'Hooks for Claude Code, Antigravity and OpenCode',
          'Python standard library and SQLite, one Docker command',
        ],
        tags: ['Python', 'SQLite', 'MCP', 'Docker'],
        link: { label: 'Website', url: 'https://dineshvg-agent-board.pages.dev/' },
      },
    ],
    experience: [
      {
        id: 'gematik-arch',
        company: 'gematik',
        role: 'Lead Android Developer & Software Architect',
        period: '2026 — now',
        location: 'Remote',
        summary: 'Architecture of the E-Rezept app, the PoPP SDK and the Push-Gateway.',
      },
      {
        id: 'gematik-sr',
        company: 'gematik',
        role: 'Lead Developer',
        period: '2023 — 2026',
        location: 'Remote',
        summary: 'Led the Android team: releases, CI/CD, architecture reviews and mentoring.',
      },
      {
        id: 'ibm',
        company: 'IBM iX DACH',
        role: 'Senior Developer',
        period: '2022 — 2023',
        location: 'Remote',
        summary: 'Built the maternity pass in the Barmer eCare app with Kotlin Multiplatform.',
      },
      {
        id: 'rewe',
        company: 'REWE digital',
        role: 'Software Developer',
        period: '2019 — 2021',
        location: 'Cologne',
        summary: 'Features for the REWE and PENNY Android apps and their loyalty programs.',
      },
      {
        id: 'authada',
        company: 'AUTHADA',
        role: 'Software Developer',
        period: '2016 — 2019',
        location: 'Darmstadt',
        summary: 'Security-critical identity features; moved the app from Java to Kotlin.',
      },
    ],
    education: [
      { degree: 'M.Sc. Electrical Engineering & IT', school: 'TU Darmstadt', period: '2014 — 2017' },
      { degree: 'B.E. Electrical Engineering', school: 'Anna University', period: '2006 — 2010' },
    ],
    skills: [
      { title: 'Architecture', skills: ['iSAQB CPSA-F', 'Clean Architecture', 'Zero-Trust (ZETA)', 'OIDC & PKCE'] },
      { title: 'Mobile', skills: ['Kotlin', 'Android SDK', 'Jetpack Compose', 'Kotlin Multiplatform', 'NFC smartcards'] },
      { title: 'Backend', skills: ['Ktor', 'FHIR', 'Push (FCM)', 'WebSockets', 'Docker'] },
      { title: 'Delivery & AI', skills: ['Gradle', 'CI/CD', 'Play Store releases', 'MCP', 'AI agents'] },
    ],
    languages: [
      { name: 'English', level: 'C2' },
      { name: 'German', level: 'B2' },
    ],
    stats: [
      { value: '2M+', label: 'E-Rezept app users' },
      { value: '4.2★', label: 'Play Store rating, up from 2.0' },
      { value: '10 yrs', label: 'Building Android apps' },
      { value: 'CPSA-F', label: 'iSAQB certified architect' },
    ],
    ui: {
      education: 'Education',
      certification: 'Certification',
      certificationName: 'Certified Professional for Software Architecture',
      languages: 'Languages',
      viewCertificate: 'View certificate',
      contactTitle: "Let's build something that matters.",
      contactEmail: 'Send an email',
      contactLinkedIn: 'Message on LinkedIn',
      emailSubject: 'Opportunity via your website',
      downloadPdf: 'Download resume',
      toggleTheme: 'Toggle light and dark mode',
      footer: 'Stuttgart, Germany',
      location: 'Stuttgart, Germany',
    },
  },
  de: {
    hero: {
      title: 'Softwarearchitekt & Lead Android Developer',
      headline: 'Sichere mobile Apps für das digitale Gesundheitswesen.',
      intro:
        'Ich verantworte die Android-Architektur der E-Rezept-App bei der gematik und entwerfe das PoPP-SDK in Kotlin Multiplatform für Kassen-Apps.',
      availability: 'Offen für neue Herausforderungen',
    },
    sections: {
      work: 'Ausgewählte Projekte',
      experience: 'Berufserfahrung',
      skills: 'Kompetenzen',
      background: 'Hintergrund',
      contact: 'Kontakt',
    },
    projects: [
      {
        id: 'e-rezept-app',
        title: 'E-Rezept-App & Push-Gateway',
        badge: '2 Mio.+ Nutzer',
        description:
          'Android-Architektur und Releases der offiziellen E-Rezept-App sowie das Push-Gateway-Backend für ihre Benachrichtigungen.',
        iconType: 'ehealth',
        highlights: [
          'Play-Store-Bewertung von 2,0 auf über 4,2 gesteigert',
          'Sichere App-zu-App-Übergabe und Push-Zustellung',
          'Modulares Kotlin und gemeinsame CI/CD-Plugins',
        ],
        callout: {
          label: 'KI-Arbeit',
          title: 'KI-gestütztes End-to-End-Testen',
          text: 'Ein Chat mit einem KI-Agenten übernimmt Praxis, Patient und Apotheke und führt ein Rezept durch seinen gesamten Weg.',
          metric: '15 Min. → 30 s',
          metricLabel: 'pro Testfall',
        },
        tags: ['Android', 'Kotlin', 'FHIR', 'FCM', 'MCP'],
      },
      {
        id: 'popp-sdk',
        title: 'PoPP Mobile SDK',
        badge: 'Kotlin Multiplatform',
        description:
          'Ermöglicht Kassen-Apps den Nachweis der Patientenanwesenheit per NFC-Gesundheitskarte, auf Android, iOS und Desktop.',
        iconType: 'kmp',
        highlights: [],
        tags: ['KMP', 'NFC · PACE', 'ZETA Zero-Trust'],
      },
      {
        id: 'app-to-app-auth',
        title: 'App-zu-App-Anmeldung',
        badge: 'Auth',
        description:
          'Eine Offline-Testumgebung für die Anmeldung zwischen Gesundheits-Apps: ein Mock-Identity-Provider in Docker, ganz ohne Smartcard.',
        iconType: 'auth',
        highlights: [],
        tags: ['Ktor', 'OIDC · PKCE', 'Docker'],
      },
      {
        id: 'glasgang',
        title: 'Glasgang',
        badge: 'Eigenes Projekt',
        description:
          'KI-Agenten testen mobile Apps anhand von Tests in Alltagssprache, auf Android, Emulatoren und dem iOS-Simulator. Das Ergebnis prüft das Gerät, nicht das Modell.',
        iconType: 'ai',
        highlights: [
          'Einmal aufzeichnen, ohne Modell und Tokens wiederholen',
          'Jeder KI-Agent steuert das Smartphone per MCP',
          'Barrierefreiheitsprüfungen mit echtem TalkBack',
        ],
        tags: ['Kotlin', 'MCP', 'Android · iOS', 'React Native'],
        link: { label: 'Blogartikel (EN)', url: 'blog/tests-in-plain-english.html' },
      },
      {
        id: 'agent-board',
        title: 'Agent Board',
        badge: 'Open Source',
        description:
          'Eine lokale Zentrale, über die Coding-Agenten Aufgaben, Sperren und Nachrichten per CLI und MCP teilen, mit Web-Konsole.',
        iconType: 'board',
        highlights: [
          'Übergabe der Arbeit, sobald ein Agent sein Nutzungslimit erreicht',
          'Hooks für Claude Code, Antigravity und OpenCode',
          'Nur Python-Standardbibliothek und SQLite, Start mit einem Docker-Befehl',
        ],
        tags: ['Python', 'SQLite', 'MCP', 'Docker'],
        link: { label: 'Website', url: 'https://dineshvg-agent-board.pages.dev/' },
      },
    ],
    experience: [
      {
        id: 'gematik-arch',
        company: 'gematik',
        role: 'Lead Android Developer & Softwarearchitekt',
        period: '2026 — heute',
        location: 'Remote',
        summary: 'Architektur der E-Rezept-App, des PoPP-SDK und des Push-Gateways.',
      },
      {
        id: 'gematik-sr',
        company: 'gematik',
        role: 'Lead Developer',
        period: '2023 — 2026',
        location: 'Remote',
        summary: 'Leitung des Android-Teams: Releases, CI/CD, Architektur-Reviews und Mentoring.',
      },
      {
        id: 'ibm',
        company: 'IBM iX DACH',
        role: 'Senior Developer',
        period: '2022 — 2023',
        location: 'Remote',
        summary: 'Entwicklung des Mutterpasses in der Barmer-eCare-App mit Kotlin Multiplatform.',
      },
      {
        id: 'rewe',
        company: 'REWE digital',
        role: 'Software Developer',
        period: '2019 — 2021',
        location: 'Köln',
        summary: 'Features für die Android-Apps von REWE und PENNY und deren Bonusprogramme.',
      },
      {
        id: 'authada',
        company: 'AUTHADA',
        role: 'Software Developer',
        period: '2016 — 2019',
        location: 'Darmstadt',
        summary: 'Sicherheitskritische Identitätsfunktionen; Migration der App von Java auf Kotlin.',
      },
    ],
    education: [
      { degree: 'M.Sc. Elektrotechnik & Informationstechnik', school: 'TU Darmstadt', period: '2014 — 2017' },
      { degree: 'B.E. Elektrotechnik', school: 'Anna University', period: '2006 — 2010' },
    ],
    skills: [
      { title: 'Architektur', skills: ['iSAQB CPSA-F', 'Clean Architecture', 'Zero-Trust (ZETA)', 'OIDC & PKCE'] },
      { title: 'Mobile', skills: ['Kotlin', 'Android SDK', 'Jetpack Compose', 'Kotlin Multiplatform', 'NFC-Smartcards'] },
      { title: 'Backend', skills: ['Ktor', 'FHIR', 'Push (FCM)', 'WebSockets', 'Docker'] },
      { title: 'Delivery & KI', skills: ['Gradle', 'CI/CD', 'Play-Store-Releases', 'MCP', 'KI-Agenten'] },
    ],
    languages: [
      { name: 'Englisch', level: 'C2' },
      { name: 'Deutsch', level: 'B2' },
    ],
    stats: [
      { value: '2 Mio.+', label: 'Nutzer der E-Rezept-App' },
      { value: '4,2★', label: 'Play-Store-Bewertung, vorher 2,0' },
      { value: '10 J.', label: 'Android-Entwicklung' },
      { value: 'CPSA-F', label: 'iSAQB-zertifizierter Architekt' },
    ],
    ui: {
      education: 'Ausbildung',
      certification: 'Zertifizierung',
      certificationName: 'Certified Professional for Software Architecture',
      languages: 'Sprachen',
      viewCertificate: 'Zertifikat ansehen',
      contactTitle: 'Lassen Sie uns gemeinsam etwas bewegen.',
      contactEmail: 'E-Mail schreiben',
      contactLinkedIn: 'Nachricht auf LinkedIn',
      emailSubject: 'Anfrage über Ihre Website',
      downloadPdf: 'Lebenslauf herunterladen',
      toggleTheme: 'Hell- und Dunkelmodus umschalten',
      footer: 'Stuttgart, Deutschland',
      location: 'Stuttgart, Deutschland',
    },
  },
};
