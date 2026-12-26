import {
  ABOUT_CONTENT,
  ASSISTANT_TOPICS,
  IMPACT_STATS,
  PROFILE,
  PROJECTS,
  SERVICES,
} from './siteContent';

export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  shortCode: string;
  isRtl?: boolean;
}

export interface TranslationBundle {
  nav: {
    about: string;
    projects: string;
    services: string;
    contact: string;
    getInTouch: string;
    languageLabel: string;
    searchPlaceholder: string;
    customTranslateBtn: string;
    translatingText: string;
    resetEnglish: string;
    autoDetectedHint: string;
    customHelper: string;
  };
  hero: {
    role: string;
    headline: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    headshotHint: string;
    education: string;
  };
  stats: Array<{ label: string; detail: string }>;
  about: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    highlights: string[];
    skillsHeading: string;
    skillsSubheading: string;
  };
  projects: {
    eyebrow: string;
    heading: string;
    subheading: string;
    categories: {
      all: string;
      ai: string;
      web: string;
      automation: string;
    };
    viewCaseStudy: string;
    modalProblem: string;
    modalSolution: string;
    modalStack: string;
    modalLivePreview: string;
    modalRepo: string;
    close: string;
    items: Array<{
      id: string;
      title: string;
      shortSummary: string;
      problem: string;
      solution: string;
    }>;
  };
  services: {
    eyebrow: string;
    heading: string;
    subheading: string;
    items: Array<{
      id: string;
      title: string;
      description: string;
      deliverables: string[];
    }>;
  };
  credentials: {
    eyebrow: string;
    heading: string;
    subheading: string;
    credentialIdLabel: string;
    issuedLabel: string;
    verifyLink: string;
    placeholderNote: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    description: string;
    emailLabel: string;
    locationLabel: string;
    locationValue: string;
    availabilityLabel: string;
    responseTime: string;
    connectOnline: string;
    formName: string;
    formNamePlaceholder: string;
    formEmail: string;
    formEmailPlaceholder: string;
    formProjectType: string;
    projectTypes: string[];
    formMessage: string;
    formMessagePlaceholder: string;
    submitButton: string;
    errorName: string;
    errorEmail: string;
    errorMessage: string;
    successTitle: string;
    successBody: string;
    sendAnother: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    connect: string;
    copyright: string;
    backToTop: string;
  };
  assistant: {
    triggerOpen: string;
    triggerClose: string;
    title: string;
    subtitle: string;
    greeting: string;
    inputPlaceholder: string;
    fallbackReply: string;
    fallbackJump: string;
    topics: Array<{
      id: string;
      chipLabel: string;
      reply: string;
      jumpLabel?: string;
    }>;
  };
}

export const BUILT_IN_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', shortCode: 'EN' },
  { code: 'ne', label: 'Nepali', nativeLabel: 'नेपाली', shortCode: 'NE' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', shortCode: 'HI' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', shortCode: 'ES' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', shortCode: 'FR' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', shortCode: 'DE' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', shortCode: 'AR', isRtl: true },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', shortCode: 'JA' },
];

export const ENGLISH_BUNDLE: TranslationBundle = {
  nav: {
    about: 'About',
    projects: 'Projects',
    services: 'Services',
    contact: 'Contact',
    getInTouch: 'Get in Touch',
    languageLabel: 'Language',
    searchPlaceholder: 'Type any language (e.g. Korean, Italian)...',
    customTranslateBtn: 'Translate',
    translatingText: 'Translating page...',
    resetEnglish: 'Back to English',
    autoDetectedHint: 'Auto-detected from browser',
    customHelper: 'Pick a language above or type any language to translate instantly.',
  },
  hero: {
    role: PROFILE.role,
    headline: PROFILE.heroHeadline,
    subtitle: PROFILE.heroSubtitle,
    ctaPrimary: 'View Case Studies',
    ctaSecondary: 'Contact Me',
    headshotHint: PROFILE.headshotHint,
    education: PROFILE.education,
  },
  stats: IMPACT_STATS.map((s) => ({ label: s.label, detail: s.detail })),
  about: {
    eyebrow: ABOUT_CONTENT.eyebrow,
    heading: ABOUT_CONTENT.heading,
    paragraphs: ABOUT_CONTENT.paragraphs,
    highlights: ABOUT_CONTENT.highlights,
    skillsHeading: 'Skills & Core Capabilities',
    skillsSubheading: 'Modern technologies selected for speed, reliability, and clear maintenance.',
  },
  projects: {
    eyebrow: 'Featured Work',
    heading: 'Project Showcase & Case Studies',
    subheading:
      'Explore selected builds across AI software, full-stack web platforms, mobile apps, and automation systems. Select any card to view the full breakdown.',
    categories: {
      all: 'All',
      ai: 'AI Software',
      web: 'Web Development',
      automation: 'Automation',
    },
    viewCaseStudy: 'View Case Study',
    modalProblem: 'Problem',
    modalSolution: 'Solution',
    modalStack: 'Architecture & Technology Stack',
    modalLivePreview: 'Live Preview (Placeholder)',
    modalRepo: 'Repository (Placeholder)',
    close: 'Close',
    items: PROJECTS.map((p) => ({
      id: p.id,
      title: p.title,
      shortSummary: p.shortSummary,
      problem: p.problem,
      solution: p.solution,
    })),
  },
  services: {
    eyebrow: 'Services',
    heading: 'How I Can Help Your Team',
    subheading:
      'Focused services designed to deliver modern websites, mobile apps, and reliable systems with quality and customer satisfaction first.',
    items: SERVICES.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      deliverables: s.deliverables,
    })),
  },
  credentials: {
    eyebrow: 'Credentials',
    heading: 'Certifications & Qualifications',
    subheading:
      'Verified training and ongoing learning across AI workflows, modern web & mobile development, cloud fundamentals, and technical SEO.',
    credentialIdLabel: 'Credential ID',
    issuedLabel: 'Issued',
    verifyLink: 'Verify Credential',
    placeholderNote: 'Update IDs & links in siteContent.ts',
  },
  contact: {
    eyebrow: 'Contact',
    heading: "Let's Discuss Your Next Project",
    description:
      'Whether you are planning a modern website, a mobile app, or a smart workflow integration, feel free to send a note below.',
    emailLabel: 'Email',
    locationLabel: 'Location',
    locationValue: PROFILE.location,
    availabilityLabel: 'Availability',
    responseTime: PROFILE.responseTime,
    connectOnline: 'Connect Online',
    formName: 'Name',
    formNamePlaceholder: 'Your full name',
    formEmail: 'Email',
    formEmailPlaceholder: 'you@company.com',
    formProjectType: 'Project Type',
    projectTypes: [
      'AI Software Engineering',
      'Full-Stack Web Development',
      'Mobile App Development',
      'Workflow Automation & Integration',
    ],
    formMessage: 'Message',
    formMessagePlaceholder:
      'Share a quick summary of your goals, scope, and ideal launch timeline...',
    submitButton: 'Send Message',
    errorName: 'Please enter your name.',
    errorEmail: 'Please enter a valid email address.',
    errorMessage: 'Please share a brief message (at least 15 characters).',
    successTitle: 'Message Sent Successfully',
    successBody:
      'Thank you for reaching out. Your inquiry has been validated for this site preview. For immediate contact, email',
    sendAnother: 'Send Another Message',
  },
  footer: {
    tagline:
      'AI Software Engineer & Web Developer. Leveraging AI to build modern websites, mobile apps, and dependable integrations.',
    quickLinks: 'Quick Links',
    connect: 'Connect',
    copyright: `All rights reserved.`,
    backToTop: 'Back to Top',
  },
  assistant: {
    triggerOpen: 'Ask AI Assistant',
    triggerClose: 'Close Assistant',
    title: 'AI Assistant',
    subtitle: 'Portfolio guide · Instant replies',
    greeting: `Hello! I'm the portfolio AI Assistant for ${PROFILE.name}. Ask me about services, recent projects, availability, or contact details.`,
    inputPlaceholder: 'Ask about services, projects...',
    fallbackReply: `I can share quick details about ${PROFILE.name}'s services, featured case studies, availability, or how to get in touch. Try one of the quick-prompt buttons below or reach out at ${PROFILE.email}.`,
    fallbackJump: 'Contact Navaraj',
    topics: ASSISTANT_TOPICS.map((t) => ({
      id: t.id,
      chipLabel: t.chipLabel,
      reply: t.reply,
      jumpLabel: t.jumpLabel,
    })),
  },
};

export const PARTIAL_TRANSLATIONS: Record<string, TranslationBundle> = {
  en: ENGLISH_BUNDLE,
  ne: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: 'परिचय',
      projects: 'परियोजनाहरू',
      services: 'सेवाहरू',
      contact: 'सम्पर्क',
      getInTouch: 'सम्पर्क गर्नुहोस्',
      languageLabel: 'भाषा',
      searchPlaceholder: 'कुनै पनि भाषा लेख्नुहोस् (जस्तै: कोरियन)...',
      customTranslateBtn: 'अनुवाद',
      translatingText: 'पेज अनुवाद हुँदैछ...',
      resetEnglish: 'अंग्रेजीमा फर्कनुहोस्',
      autoDetectedHint: 'ब्राउजरबाट स्वतः पहिचान गरियो',
      customHelper: 'माथि भाषा छान्नुहोस् वा कुनै पनि भाषामा अनुवाद गर्न लेख्नुहोस्।',
    },
    hero: {
      role: 'एआई सफ्टवेयर इन्जिनियर र वेब डेभलपर',
      headline: 'विश्वसनीय र स्मार्ट वेब प्रणाली निर्माण',
      subtitle:
        'म एआईको शक्ति प्रयोग गरेर आधुनिक र पूर्ण वेबसाइट तथा मोबाइल एपहरू बनाउँछु—गुणस्तर र ग्राहक सन्तुष्टिलाई सर्वोच्च प्राथमिकता दिँदै।',
      ctaPrimary: 'परियोजनाहरू हेर्नुहोस्',
      ctaSecondary: 'सम्पर्क गर्नुहोस्',
      headshotHint: 'आफ्नो फोटो राख्नुहोस्',
      education: '+२ उत्तीर्ण · डिप्लोमा इन कम्प्युटर एप्लिकेसन',
    },
    stats: [
      { label: 'सम्पन्न परियोजनाहरू', detail: 'वेब एप, मोबाइल एप र एआई उपकरणहरू' },
      { label: 'प्रणाली अपटाइम', detail: 'प्रोडक्सन सेवाहरूमा स्थिरता' },
      { label: 'प्रतिक्रिया गति', detail: 'औसत ग्लोबल एपीआई गति' },
      { label: 'ग्राहक सन्तुष्टि', detail: 'गुणस्तर-केन्द्रित साझेदारी' },
    ],
    about: {
      eyebrow: 'नवराजको परिचय',
      heading: 'आधुनिक एआई प्रविधिद्वारा सिर्जनात्मक विचारलाई यथार्थमा बदल्दै',
      paragraphs: [
        'परम्परागत कोडिङको पृष्ठभूमि नभए तापनि म एआई एजेन्टहरूको उपयोग गरेर आधुनिक एप्लिकेसन र वेबसाइटहरू डिजाइन तथा निर्माण गर्छु। नयाँ प्रविधि अपनाएर गुणस्तर र ग्राहक सन्तुष्टिलाई सर्वोच्च प्राथमिकता दिँदै म सिर्जनात्मक विचारहरूलाई जीवन दिन्छु।',
        'आकर्षक बिजनेस वेबसाइट, मोबाइल एप्लिकेसन र स्मार्ट वर्कफ्लो इन्टिग्रेसनमार्फत वास्तविक समस्या समाधान गर्ने सहज र भरपर्दो उत्पादन दिनु मेरो मुख्य लक्ष्य हो।',
      ],
      highlights: [
        'एआई-सहयोगित प्रक्रियाबाट छिटो आधुनिक वेबसाइट र मोबाइल एप निर्माण',
        'सफा डिजाइन, सहज प्रयोग र ग्राहक सन्तुष्टिमा विशेष ध्यान',
        'एसइओ, मोबाइल रेस्पोन्सिभनेस र बहुभाषी समर्थनसहित',
      ],
      skillsHeading: 'सीप र मुख्य क्षमताहरू',
      skillsSubheading: 'गति, विश्वसनीयता र सहज मर्मतका लागि चुनिएका आधुनिक प्रविधिहरू।',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: 'विशेष कार्यहरू',
      heading: 'परियोजना प्रदर्शनी र केस स्टडी',
      subheading:
        'एआई सफ्टवेयर, वेब प्लेटफर्म, मोबाइल एप र अटोमेसन प्रणालीहरूका चयन गरिएका कामहरू हेर्नुहोस्।',
      categories: {
        all: 'सबै',
        ai: 'एआई सफ्टवेयर',
        web: 'वेब विकास',
        automation: 'अटोमेसन',
      },
      viewCaseStudy: 'विवरण हेर्नुहोस्',
      modalProblem: 'समस्या',
      modalSolution: 'समाधान',
      modalStack: 'आर्किटेक्चर र प्रविधि',
      modalLivePreview: 'लाइभ प्रिभ्यु',
      modalRepo: 'रिपोजिटरी',
      close: 'बन्द गर्नुहोस्',
    },
    services: {
      eyebrow: 'सेवाहरू',
      heading: 'म तपाईंको टिमलाई कसरी सहयोग गर्न सक्छु',
      subheading:
        'गुणस्तर र ग्राहक सन्तुष्टिलाई केन्द्रमा राखेर आधुनिक वेबसाइट, मोबाइल एप र स्मार्ट प्रणाली सेवाहरू।',
      items: [
        {
          id: 'ai-software-engineering',
          title: 'एआई सफ्टवेयर इन्जिनियरिङ',
          description: 'उच्च सटीकता र भरपर्दो गतिको साथ स्मार्ट खोज, सिफारिस र एआई-सञ्चालित सुविधाहरू।',
          deliverables: [
            'हाइब्रिड खोज र एआई पाइपलाइनहरू',
            'मोडेल सर्भिङ एपीआई र परीक्षण',
            'लागत-किफायती क्यासिङ र ब्याकअप',
          ],
        },
        {
          id: 'fullstack-web-development',
          title: 'वेब र मोबाइल एप विकास',
          description: 'सबै उपकरणमा छिटो चल्ने, एसइओ-मैत्री र आकर्षक वेबसाइट तथा मोबाइल एप्लिकेसनहरू।',
          deliverables: [
            'बिजनेस वेबसाइट र SaaS प्लेटफर्महरू',
            'रेस्पोन्सिभ मोबाइल एप अनुभव',
            'एसइओ र उच्च पर्फर्मेन्स ट्युनिङ',
          ],
        },
        {
          id: 'workflow-automation',
          title: 'वर्कफ्लो अटोमेसन र इन्टिग्रेसन',
          description: 'सीआरएम, पेमेन्ट र डेटाबेसहरूलाई आपसमा जोडेर दैनिक कामहरू स्वचालित बनाउने सेवा।',
          deliverables: [
            'वेबहुक र स्वचालित सिङ्क सेवाहरू',
            'त्रुटि सुरक्षा र अलर्ट प्रणाली',
            'पुरानो प्रणालीको आधुनिकीकरण',
          ],
        },
      ],
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'सम्पर्क',
      heading: 'तपाईंको आगामी परियोजनाबारे कुरा गरौं',
      description:
        'तपाईं आधुनिक वेबसाइट, मोबाइल एप वा स्मार्ट अटोमेसन बनाउने योजनामा हुनुहुन्छ भने तल सन्देश पठाउनुहोस्।',
      emailLabel: 'इमेल',
      locationLabel: 'स्थान',
      availabilityLabel: 'उपलब्धता',
      responseTime: '१ कार्य दिनभित्र जवाफ',
      connectOnline: 'अनलाइन जोडिनुहोस्',
      formName: 'नाम',
      formNamePlaceholder: 'तपाईंको पूरा नाम',
      formEmail: 'इमेल',
      formProjectType: 'परियोजनाको प्रकार',
      formMessage: 'सन्देश',
      formMessagePlaceholder: 'तपाईंको योजना र समयसीमाबारे छोटो जानकारी लेख्नुहोस्...',
      submitButton: 'सन्देश पठाउनुहोस्',
      errorName: 'कृपया आफ्नो नाम लेख्नुहोस्।',
      errorEmail: 'कृपया सही इमेल ठेगाना लेख्नुहोस्।',
      errorMessage: 'कृपया कम्तीमा १५ अक्षरको सन्देश लेख्नुहोस्।',
      successTitle: 'सन्देश सफलतापूर्वक पठाइयो',
      sendAnother: 'अर्को सन्देश पठाउनुहोस्',
    },
    footer: {
      tagline:
        'एआई सफ्टवेयर इन्जिनियर र वेब डेभलपर। एआईको प्रयोगबाट आधुनिक वेबसाइट, मोबाइल एप र भरपर्दो प्रणाली निर्माण।',
      quickLinks: 'छिटो लिंकहरू',
      connect: 'सम्पर्क',
      copyright: 'सर्वाधिकार सुरक्षित।',
      backToTop: 'माथि जानुहोस्',
    },
    assistant: {
      triggerOpen: 'एआई सहायक सोध्नुहोस्',
      triggerClose: 'सहायक बन्द गर्नुहोस्',
      title: 'एआई सहायक',
      subtitle: 'पोर्टफोलियो गाइड · तुरुन्त जवाफ',
      greeting:
        'नमस्ते! म Navaraj Bot को पोर्टफोलियो एआई सहायक हुँ। सेवा, परियोजना, उपलब्धता वा सम्पर्कबारे सोध्नुहोस्।',
      inputPlaceholder: 'सेवा वा परियोजनाबारे सोध्नुहोस्...',
      fallbackReply:
        'म सेवाहरू, प्रमुख परियोजनाहरू, उपलब्धता वा सम्पर्क विवरणबारे जानकारी दिन सक्छु। तलका बटन प्रयोग गर्नुहोस् वा navarajbot@gmail.com मा इमेल गर्नुहोस्।',
      fallbackJump: 'सम्पर्कमा जानुहोस्',
      topics: ASSISTANT_TOPICS.map((t) => ({
        id: t.id,
        chipLabel:
          t.id === 'services'
            ? 'सेवाहरू हेर्नुहोस्'
            : t.id === 'projects'
              ? 'नयाँ परियोजनाहरू'
              : t.id === 'availability'
                ? 'उपलब्धता'
                : 'सम्पर्क कसरी गर्ने',
        reply: t.reply,
        jumpLabel:
          t.jumpTarget === 'services'
            ? 'सेवामा जानुहोस्'
            : t.jumpTarget === 'projects'
              ? 'परियोजनामा जानुहोस्'
              : 'सम्पर्कमा जानुहोस्',
      })),
    },
  },
  hi: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: 'परिचय',
      projects: 'प्रोजेक्ट्स',
      services: 'सेवाएँ',
      contact: 'संपर्क',
      getInTouch: 'संपर्क करें',
      languageLabel: 'भाषा',
      searchPlaceholder: 'कोई भी भाषा लिखें (जैसे: कोरियन, तमिल)...',
      customTranslateBtn: 'अनुवाद',
      translatingText: 'पेज अनुवाद हो रहा है...',
      resetEnglish: 'अंग्रेज़ी पर लौटें',
      autoDetectedHint: 'ब्राउज़र से स्वतः पहचाना गया',
      customHelper: 'ऊपर भाषा चुनें या तुरंत अनुवाद के लिए कोई भी भाषा लिखें।',
    },
    hero: {
      role: 'एआई सॉफ्टवेयर इंजीनियर और वेब डेवलपर',
      headline: 'स्केलेबल और स्मार्ट वेब सिस्टम का निर्माण',
      subtitle:
        'मैं एआई की शक्ति का उपयोग करके आधुनिक, पूर्ण वेबसाइट और मोबाइल ऐप बनाता हूँ—गुणवत्ता और ग्राहक संतुष्टि को सर्वोच्च प्राथमिकता देते हुए।',
      ctaPrimary: 'केस स्टडी देखें',
      ctaSecondary: 'संपर्क करें',
      headshotHint: 'अपनी फोटो बदलें',
      education: '+2 स्नातक · कंप्यूटर एप्लिकेशन में डिप्लोमा',
    },
    stats: [
      { label: 'पूर्ण प्रोजेक्ट्स', detail: 'वेब ऐप, मोबाइल ऐप और एआई टूल्स' },
      { label: 'सिस्टम अपटाइम', detail: 'प्रोडक्शन डिप्लॉयमेंट पर' },
      { label: 'रिस्पॉन्स स्पीड', detail: 'औसत ग्लोबल एपीआई गति' },
      { label: 'ग्राहक संतुष्टि', detail: 'गुणवत्ता-केंद्रित साझेदारी' },
    ],
    about: {
      eyebrow: 'नवराज के बारे में',
      heading: 'आधुनिक एआई तकनीक से रचनात्मक विचारों को साकार करना',
      paragraphs: [
        'हालाँकि मेरी पारंपरिक कोडिंग पृष्ठभूमि नहीं है, मैं आधुनिक और पूर्ण वेबसाइट तथा मोबाइल ऐप बनाने के लिए एआई की शक्ति का उपयोग करता हूँ। नई तकनीक को अपनाकर, गुणवत्ता और ग्राहक संतुष्टि को सर्वोच्च प्राथमिकता देते हुए मैं रचनात्मक विचारों को जीवंत करता हूँ।',
        'आकर्षक बिज़नेस वेबसाइट, मोबाइल ऐप और स्मार्ट ऑटोमेशन के माध्यम से सरल, तेज़ और भरोसेमंद उत्पाद तैयार करना मेरा मुख्य लक्ष्य है।',
      ],
      highlights: [
        'एआई-संचालित कार्यप्रणाली से आधुनिक वेबसाइट और मोबाइल ऐप निर्माण',
        'स्वच्छ डिज़ाइन, उपयोगिता और ग्राहक संतुष्टि पर विशेष ध्यान',
        'एसईओ, मोबाइल रिस्पॉन्सिवनेस और बहुभाषी सुविधा सहित',
      ],
      skillsHeading: 'कौशल और मुख्य क्षमताएँ',
      skillsSubheading: 'गति, विश्वसनीयता और आसान रखरखाव के लिए चुनी गई आधुनिक तकनीकें।',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: 'प्रमुख कार्य',
      heading: 'प्रोजेक्ट शोकेस और केस स्टडी',
      subheading: 'एआई सॉफ्टवेयर, वेब प्लेटफॉर्म और ऑटोमेशन सिस्टम के चुनिंदा प्रोजेक्ट देखें।',
      categories: { all: 'सभी', ai: 'एआई सॉफ्टवेयर', web: 'वेब विकास', automation: 'ऑटोमेशन' },
      viewCaseStudy: 'केस स्टडी देखें',
      modalProblem: 'समस्या',
      modalSolution: 'समाधान',
      modalStack: 'आर्किटेक्चर और तकनीक',
      modalLivePreview: 'लाइव प्रीव्यू',
      modalRepo: 'रिपॉजिटरी',
      close: 'बंद करें',
    },
    services: {
      ...ENGLISH_BUNDLE.services,
      eyebrow: 'सेवाएँ',
      heading: 'मैं आपकी टीम की कैसे मदद कर सकता हूँ',
      subheading: 'गुणवत्ता और ग्राहक संतुष्टि के साथ आधुनिक वेबसाइट, मोबाइल ऐप और ऑटोमेशन सेवाएँ।',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'संपर्क',
      heading: 'आइए आपके अगले प्रोजेक्ट पर चर्चा करें',
      description: 'यदि आप आधुनिक वेबसाइट, मोबाइल ऐप या स्मार्ट इंटीग्रेशन बनवाना चाहते हैं, तो नीचे संदेश भेजें।',
      emailLabel: 'ईमेल',
      locationLabel: 'स्थान',
      availabilityLabel: 'उपलब्धता',
      responseTime: '1 कार्यदिवस के भीतर उत्तर',
      connectOnline: 'ऑनलाइन जुड़ें',
      formName: 'नाम',
      formEmail: 'ईमेल',
      formProjectType: 'प्रोजेक्ट का प्रकार',
      formMessage: 'संदेश',
      submitButton: 'संदेश भेजें',
      successTitle: 'संदेश सफलतापूर्वक भेजा गया',
      sendAnother: 'एक और संदेश भेजें',
    },
    footer: {
      tagline: 'एआई सॉफ्टवेयर इंजीनियर और वेब डेवलपर। आधुनिक वेबसाइट, मोबाइल ऐप और विश्वसनीय इंटीग्रेशन।',
      quickLinks: 'त्वरित लिंक',
      connect: 'संपर्क',
      copyright: 'सर्वाधिकार सुरक्षित।',
      backToTop: 'ऊपर जाएँ',
    },
    assistant: {
      ...ENGLISH_BUNDLE.assistant,
      triggerOpen: 'AI असिस्टेंट से पूछें',
      triggerClose: 'असिस्टेंट बंद करें',
      title: 'AI असिस्टेंट',
      subtitle: 'पोर्टफोलियो गाइड · त्वरित उत्तर',
      greeting: 'नमस्ते! मैं Navaraj Bot का AI असिस्टेंट हूँ। सेवाओं, प्रोजेक्ट्स या संपर्क विवरण के बारे में पूछें।',
      inputPlaceholder: 'सेवाओं या प्रोजेक्ट्स के बारे में पूछें...',
    },
  },
  es: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: 'Sobre mí',
      projects: 'Proyectos',
      services: 'Servicios',
      contact: 'Contacto',
      getInTouch: 'Hablemos',
      languageLabel: 'Idioma',
      searchPlaceholder: 'Escribe cualquier idioma (ej. italiano)...',
      customTranslateBtn: 'Traducir',
      translatingText: 'Traduciendo página...',
      resetEnglish: 'Volver al inglés',
      autoDetectedHint: 'Detectado automáticamente',
      customHelper: 'Elige un idioma o escribe cualquiera para traducir al instante.',
    },
    hero: {
      role: 'Ingeniero de Software IA y Desarrollador Web',
      headline: 'Construyendo Sistemas Web Escalables e Inteligentes',
      subtitle:
        'Aprovecho el poder de la IA para crear sitios web y aplicaciones móviles modernas y completas, dando vida a ideas creativas con la calidad y la satisfacción del cliente como prioridad.',
      ctaPrimary: 'Ver Casos de Estudio',
      ctaSecondary: 'Contáctame',
      headshotHint: 'Reemplaza con tu foto',
      education: 'Graduado +2 · Diploma en Aplicaciones Informáticas',
    },
    stats: [
      { label: 'Proyectos Entregados', detail: 'Web, apps móviles y herramientas IA' },
      { label: 'Disponibilidad', detail: 'En implementaciones activas' },
      { label: 'Velocidad de Respuesta', detail: 'Latencia global promedio' },
      { label: 'Satisfacción del Cliente', detail: 'Alianzas orientadas a la calidad' },
    ],
    about: {
      eyebrow: 'Sobre Navaraj',
      heading: 'Dando vida a ideas creativas con tecnología IA moderna',
      paragraphs: [
        'Aunque no tengo formación en programación tradicional, aprovecho el poder de la inteligencia artificial para construir sitios web modernos y aplicaciones móviles completas. Al adoptar nuevas tecnologías, doy vida a ideas creativas con la calidad y la satisfacción del cliente como máxima prioridad.',
        'Desde plataformas web responsivas hasta aplicaciones móviles e integraciones inteligentes, mi enfoque es ofrecer productos claros, rápidos y fiables.',
      ],
      highlights: [
        'Sitios web y apps móviles creados ágilmente con flujos impulsados por IA',
        'Enfoque total en diseño limpio, usabilidad y satisfacción del cliente',
        'SEO, diseño adaptable y soporte multilingüe incluidos',
      ],
      skillsHeading: 'Habilidades y Capacidades',
      skillsSubheading: 'Tecnologías modernas elegidas por velocidad, fiabilidad y mantenimiento claro.',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: 'Trabajo Destacado',
      heading: 'Proyectos y Casos de Estudio',
      subheading: 'Explora proyectos seleccionados de software IA, plataformas web y automatización.',
      categories: { all: 'Todos', ai: 'Software IA', web: 'Desarrollo Web', automation: 'Automatización' },
      viewCaseStudy: 'Ver Caso de Estudio',
      modalProblem: 'Problema',
      modalSolution: 'Solución',
      modalStack: 'Arquitectura y Tecnologías',
      modalLivePreview: 'Vista Previa',
      modalRepo: 'Repositorio',
      close: 'Cerrar',
    },
    services: {
      ...ENGLISH_BUNDLE.services,
      eyebrow: 'Servicios',
      heading: 'Cómo Puedo Ayudar a Tu Equipo',
      subheading: 'Servicios enfocados en sitios web modernos, apps móviles y sistemas fiables.',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'Contacto',
      heading: 'Hablemos de Tu Próximo Proyecto',
      description: 'Si planeas lanzar un sitio web moderno, una app móvil o automatizaciones, envíame un mensaje.',
      emailLabel: 'Correo',
      locationLabel: 'Ubicación',
      availabilityLabel: 'Disponibilidad',
      responseTime: 'Respuesta en 1 día hábil',
      connectOnline: 'Conecta en línea',
      formName: 'Nombre',
      formNamePlaceholder: 'Tu nombre completo',
      formEmail: 'Correo electrónico',
      formProjectType: 'Tipo de proyecto',
      formMessage: 'Mensaje',
      formMessagePlaceholder: 'Cuéntame brevemente tus objetivos y plazo estimado...',
      submitButton: 'Enviar Mensaje',
      errorName: 'Por favor ingresa tu nombre.',
      errorEmail: 'Por favor ingresa un correo válido.',
      errorMessage: 'Por favor escribe un mensaje breve (mínimo 15 caracteres).',
      successTitle: 'Mensaje Enviado',
      sendAnother: 'Enviar Otro Mensaje',
    },
    footer: {
      tagline: 'Ingeniero de Software IA y Desarrollador Web. Creando sitios web modernos, apps móviles e integraciones fiables.',
      quickLinks: 'Enlaces Rápidos',
      connect: 'Conectar',
      copyright: 'Todos los derechos reservados.',
      backToTop: 'Volver Arriba',
    },
    assistant: {
      ...ENGLISH_BUNDLE.assistant,
      triggerOpen: 'Preguntar al Asistente',
      triggerClose: 'Cerrar Asistente',
      title: 'Asistente IA',
      subtitle: 'Guía del portafolio · Respuesta rápida',
      greeting: '¡Hola! Soy el asistente de Navaraj Bot. Pregúntame sobre servicios, proyectos, disponibilidad o contacto.',
      inputPlaceholder: 'Pregunta sobre servicios o proyectos...',
      fallbackJump: 'Contactar a Navaraj',
    },
  },
  fr: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: 'À propos',
      projects: 'Projets',
      services: 'Services',
      contact: 'Contact',
      getInTouch: 'Me contacter',
      languageLabel: 'Langue',
      searchPlaceholder: 'Entrez n’importe quelle langue...',
      customTranslateBtn: 'Traduire',
      translatingText: 'Traduction en cours...',
      resetEnglish: 'Retour à l’anglais',
      autoDetectedHint: 'Détectée automatiquement',
      customHelper: 'Choisissez une langue ou saisissez-en une autre pour traduire.',
    },
    hero: {
      role: 'Ingénieur Logiciel IA & Développeur Web',
      headline: 'Concevoir des Systèmes Web Évolutifs et Intelligents',
      subtitle:
        "J'exploite la puissance de l'IA pour créer des sites web et applications mobiles modernes et complets, avec la qualité et la satisfaction client comme priorité absolue.",
      ctaPrimary: 'Voir les Projets',
      ctaSecondary: 'Me Contacter',
      headshotHint: 'Remplacez par votre photo',
      education: 'Diplômé +2 · Diplôme en Applications Informatiques',
    },
    about: {
      eyebrow: 'À propos de Navaraj',
      heading: 'Donner vie aux idées créatives grâce à l’IA moderne',
      paragraphs: [
        "Bien que je n'aie pas de formation en programmation traditionnelle, j'exploite la puissance de l'IA pour créer des sites web et des applications mobiles modernes et complets. En adoptant les nouvelles technologies, je donne vie à des idées créatives avec la qualité et la satisfaction client comme priorité absolue.",
        'Des sites web réactifs aux applications mobiles élégantes, mon objectif est de livrer des produits simples, fiables et performants.',
      ],
      highlights: [
        'Sites web et applications mobiles livrés grâce à des flux IA',
        'Priorité absolue au design soigné et à la satisfaction client',
        'SEO, adaptabilité mobile et multilingue intégrés',
      ],
      skillsHeading: 'Compétences & Savoir-faire',
      skillsSubheading: 'Des technologies modernes choisies pour la rapidité et la fiabilité.',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: 'Réalisations',
      heading: 'Projets & Études de Cas',
      categories: { all: 'Tous', ai: 'Logiciel IA', web: 'Développement Web', automation: 'Automatisation' },
      viewCaseStudy: 'Voir l’étude',
      modalProblem: 'Problème',
      modalSolution: 'Solution',
      modalStack: 'Architecture & Technologies',
      close: 'Fermer',
    },
    services: {
      ...ENGLISH_BUNDLE.services,
      eyebrow: 'Services',
      heading: 'Comment Je Peux Aider Votre Équipe',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'Contact',
      heading: 'Discutons de Votre Prochain Projet',
      submitButton: 'Envoyer le Message',
      formName: 'Nom',
      formEmail: 'E-mail',
      formProjectType: 'Type de projet',
      formMessage: 'Message',
      successTitle: 'Message Envoyé',
      sendAnother: 'Envoyer un Autre Message',
    },
    footer: {
      tagline: 'Ingénieur Logiciel IA & Développeur Web. Sites modernes, apps mobiles et intégrations fiables.',
      quickLinks: 'Liens Rapides',
      connect: 'Réseaux',
      copyright: 'Tous droits réservés.',
      backToTop: 'Haut de page',
    },
    assistant: {
      ...ENGLISH_BUNDLE.assistant,
      triggerOpen: 'Assistant IA',
      triggerClose: 'Fermer',
      title: 'Assistant IA',
      greeting: 'Bonjour ! Je suis l’assistant de Navaraj Bot. Posez vos questions sur les services, projets ou disponibilités.',
    },
  },
  de: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: 'Über mich',
      projects: 'Projekte',
      services: 'Leistungen',
      contact: 'Kontakt',
      getInTouch: 'Kontakt',
      languageLabel: 'Sprache',
      searchPlaceholder: 'Beliebige Sprache eingeben...',
      customTranslateBtn: 'Übersetzen',
      translatingText: 'Seite wird übersetzt...',
      resetEnglish: 'Zurück zu Englisch',
      autoDetectedHint: 'Automatisch erkannt',
      customHelper: 'Wählen Sie eine Sprache oder geben Sie eine beliebige ein.',
    },
    hero: {
      role: 'KI-Softwareentwickler & Webentwickler',
      headline: 'Skalierbare & Intelligente Websysteme entwickeln',
      subtitle:
        'Ich nutze die Kraft der KI, um moderne, vollwertige Websites und mobile Apps zu erstellen – mit höchster Qualität und Kundenzufriedenheit als oberste Priorität.',
      ctaPrimary: 'Fallstudien ansehen',
      ctaSecondary: 'Kontakt aufnehmen',
      headshotHint: 'Durch eigenes Foto ersetzen',
      education: '+2 Absolvent · Diplom in Computeranwendungen',
    },
    about: {
      eyebrow: 'Über Navaraj',
      heading: 'Kreative Ideen mit moderner KI zum Leben erwecken',
      paragraphs: [
        'Obwohl ich keinen klassischen Programmierhintergrund habe, nutze ich die Leistungsfähigkeit der KI, um moderne, vollwertige Websites und mobile Apps zu entwickeln. Durch den Einsatz neuer Technologien erwecke ich kreative Ideen mit Qualität und Kundenzufriedenheit als oberste Priorität zum Leben.',
        'Ob reaktionsschnelle Business-Websites, mobile Anwendungen oder smarte Prozessintegrationen – mein Fokus liegt auf zuverlässigen, klaren Ergebnissen.',
      ],
      highlights: [
        'Moderne Websites & mobile Apps mit KI-gestützten Workflows',
        'Fokus auf klares Design, Benutzerfreundlichkeit und Kundenzufriedenheit',
        'SEO, Mobiloptimierung und Mehrsprachigkeit inklusive',
      ],
      skillsHeading: 'Fähigkeiten & Kernkompetenzen',
      skillsSubheading: 'Moderne Technologien für Geschwindigkeit, Zuverlässigkeit und einfache Wartung.',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: 'Ausgewählte Arbeiten',
      heading: 'Projekte & Fallstudien',
      categories: { all: 'Alle', ai: 'KI-Software', web: 'Webentwicklung', automation: 'Automatisierung' },
      viewCaseStudy: 'Fallstudie ansehen',
      modalProblem: 'Problem',
      modalSolution: 'Lösung',
      modalStack: 'Architektur & Stack',
      close: 'Schließen',
    },
    services: {
      ...ENGLISH_BUNDLE.services,
      eyebrow: 'Leistungen',
      heading: 'Wie ich Ihr Team unterstützen kann',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'Kontakt',
      heading: 'Lassen Sie uns über Ihr Projekt sprechen',
      submitButton: 'Nachricht senden',
      formName: 'Name',
      formEmail: 'E-Mail',
      formProjectType: 'Projektart',
      formMessage: 'Nachricht',
      successTitle: 'Nachricht gesendet',
      sendAnother: 'Weitere Nachricht senden',
    },
    footer: {
      tagline: 'KI-Softwareentwickler & Webentwickler. Moderne Websites, Apps und zuverlässige Integrationen.',
      quickLinks: 'Schnellzugriff',
      connect: 'Verbinden',
      copyright: 'Alle Rechte vorbehalten.',
      backToTop: 'Nach oben',
    },
    assistant: {
      ...ENGLISH_BUNDLE.assistant,
      triggerOpen: 'KI-Assistent fragen',
      triggerClose: 'Schließen',
      title: 'KI-Assistent',
      greeting: 'Hallo! Ich bin der Portfolio-Assistent für Navaraj Bot. Fragen Sie nach Leistungen, Projekten oder Kontakt.',
    },
  },
  ar: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: 'نبذة عني',
      projects: 'المشاريع',
      services: 'الخدمات',
      contact: 'تواصل',
      getInTouch: 'تواصل معي',
      languageLabel: 'اللغة',
      searchPlaceholder: 'اكتب أي لغة للترجمة الفورية...',
      customTranslateBtn: 'ترجمة',
      translatingText: 'جارٍ ترجمة الصفحة...',
      resetEnglish: 'العودة للإنجليزية',
      autoDetectedHint: 'تم الكشف تلقائياً',
      customHelper: 'اختر لغة أو اكتب أي لغة لترجمة المحتوى فوراً.',
    },
    hero: {
      role: 'مهندس برمجيات ذكاء اصطناعي ومطور ويب',
      headline: 'بناء أنظمة ويب ذكية وقابلة للتوسع',
      subtitle:
        'أستفيد من قوة الذكاء الاصطناعي لبناء مواقع ويب وتطبيقات جوال حديثة ومتكاملة، مع وضع الجودة ورضا العملاء على رأس أولوياتي.',
      ctaPrimary: 'استعرض المشاريع',
      ctaSecondary: 'تواصل معي',
      headshotHint: 'استبدل بصورتك الشخصية',
      education: 'خريج +2 · دبلوم في تطبيقات الحاسوب',
    },
    about: {
      eyebrow: 'عن نافاراج',
      heading: 'تحويل الأفكار الإبداعية إلى واقع بتقنيات الذكاء الاصطناعي الحديثة',
      paragraphs: [
        'على الرغم من أنني لا أمتلك خلفية في البرمجة التقليدية، فإنني أستفيد من قوة الذكاء الاصطناعي لبناء مواقع ويب وتطبيقات جوال حديثة ومتكاملة. ومن خلال تبني التقنيات الجديدة، أحيي الأفكار الإبداعية مع جعل الجودة ورضا العملاء أولويتي القصوى.',
        'من المواقع الاحترافية المتجاوبة إلى تطبيقات الجوال والتكاملات الذكية، أركز على تقديم منتجات واضحة وموثوقة وسهلة الاستخدام.',
      ],
      highlights: [
        'مواقع وتطبيقات جوال حديثة باستخدام سير عمل مدعوم بالذكاء الاصطناعي',
        'تركيز قوي على التصميم النظيف ورضا العملاء',
        'تهيئة لمحركات البحث وتوافق مع جميع الشاشات وتعدد اللغات',
      ],
      skillsHeading: 'المهارات والقدرات الأساسية',
      skillsSubheading: 'تقنيات حديثة مختارة للسرعة والموثوقية وسهولة الصيانة.',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: 'أعمال مميزة',
      heading: 'معرض المشاريع ودراسات الحالة',
      categories: { all: 'الكل', ai: 'برمجيات ذكاء اصطناعي', web: 'تطوير الويب', automation: 'الأتمتة' },
      viewCaseStudy: 'عرض دراسة الحالة',
      modalProblem: 'المشكلة',
      modalSolution: 'الحل',
      modalStack: 'البنية والتقنيات',
      close: 'إغلاق',
    },
    services: {
      ...ENGLISH_BUNDLE.services,
      eyebrow: 'الخدمات',
      heading: 'كيف يمكنني مساعدة فريقك',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'تواصل',
      heading: 'لنناقش مشروعك القادم',
      submitButton: 'إرسال الرسالة',
      formName: 'الاسم',
      formEmail: 'البريد الإلكتروني',
      formProjectType: 'نوع المشروع',
      formMessage: 'الرسالة',
      successTitle: 'تم إرسال الرسالة بنجاح',
      sendAnother: 'إرسال رسالة أخرى',
    },
    footer: {
      tagline: 'مهندس برمجيات ذكاء اصطناعي ومطور ويب. مواقع حديثة وتطبيقات جوال وتكاملات موثوقة.',
      quickLinks: 'روابط سريعة',
      connect: 'تواصل',
      copyright: 'جميع الحقوق محفوظة.',
      backToTop: 'العودة للأعلى',
    },
    assistant: {
      ...ENGLISH_BUNDLE.assistant,
      triggerOpen: 'اسأل المساعد الذكي',
      triggerClose: 'إغلاق',
      title: 'المساعد الذكي',
      greeting: 'مرحباً! أنا المساعد الذكي لموقع Navaraj Bot. اسألني عن الخدمات أو المشاريع أو التواصل.',
    },
  },
  ja: {
    ...ENGLISH_BUNDLE,
    nav: {
      about: '概要',
      projects: '実績',
      services: 'サービス',
      contact: 'お問い合わせ',
      getInTouch: '相談する',
      languageLabel: '言語',
      searchPlaceholder: '任意の言語を入力（例：韓国語）...',
      customTranslateBtn: '翻訳',
      translatingText: 'ページを翻訳中...',
      resetEnglish: '英語に戻す',
      autoDetectedHint: 'ブラウザから自動検出',
      customHelper: '言語を選択するか、任意の言語名を入力して翻訳できます。',
    },
    hero: {
      role: 'AIソフトウェアエンジニア・Web開発者',
      headline: 'スケーラブルで知的なWebシステムを構築',
      subtitle:
        'AIの力を活用し、品質と顧客満足度を最優先に、高機能でモダンなWebサイトとモバイルアプリを開発します。',
      ctaPrimary: '事例を見る',
      ctaSecondary: 'お問い合わせ',
      headshotHint: 'プロフィール写真に差し替え',
      education: '+2修了 · コンピュータ応用ディプロマ',
    },
    about: {
      eyebrow: 'ナヴァラジについて',
      heading: '最新のAI技術でクリエイティブなアイデアを形にする',
      paragraphs: [
        '従来のプログラミングの背景はありませんが、AIの力を活用してモダンで高機能なWebサイトやモバイルアプリを構築しています。新しい技術を積極的に取り入れ、品質と顧客満足度を最優先にクリエイティブなアイデアを形にしています。',
        'レスポンシブなWebサイトからモバイルアプリ、業務自動化まで、分かりやすく信頼性の高いプロダクトづくりを心がけています。',
      ],
      highlights: [
        'AI活用ワークフローによるモダンなWeb・モバイルアプリ制作',
        '洗練されたデザインと顧客満足度への徹底したこだわり',
        'SEO・レスポンシブ対応・多言語サポート標準装備',
      ],
      skillsHeading: 'スキル・主な対応領域',
      skillsSubheading: 'スピードと信頼性を両立するモダン技術を選定しています。',
    },
    projects: {
      ...ENGLISH_BUNDLE.projects,
      eyebrow: '主な実績',
      heading: 'プロジェクトと事例紹介',
      categories: { all: 'すべて', ai: 'AIソフトウェア', web: 'Web開発', automation: '自動化' },
      viewCaseStudy: '詳細を見る',
      modalProblem: '課題',
      modalSolution: '解決策',
      modalStack: '構成・技術スタック',
      close: '閉じる',
    },
    services: {
      ...ENGLISH_BUNDLE.services,
      eyebrow: 'サービス',
      heading: '提供できるサポート',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      eyebrow: 'お問い合わせ',
      heading: '次のプロジェクトについて相談しましょう',
      submitButton: '送信する',
      formName: 'お名前',
      formEmail: 'メールアドレス',
      formProjectType: 'ご相談内容',
      formMessage: 'メッセージ',
      successTitle: '送信が完了しました',
      sendAnother: '別のメッセージを送る',
    },
    footer: {
      tagline: 'AIソフトウェアエンジニア・Web開発者。モダンなWebサイトとモバイルアプリを制作。',
      quickLinks: 'クイックリンク',
      connect: 'SNS',
      copyright: 'All rights reserved.',
      backToTop: 'トップへ戻る',
    },
    assistant: {
      ...ENGLISH_BUNDLE.assistant,
      triggerOpen: 'AIアシスタント',
      triggerClose: '閉じる',
      title: 'AIアシスタント',
      greeting: 'こんにちは！Navaraj Botのポートフォリオ案内アシスタントです。サービスや実績についてお気軽にご質問ください。',
    },
  },
};
