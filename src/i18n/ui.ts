export const languages = {
  en: 'English',
  fr: 'Français',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'en';

export const ui = {
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.projects': 'Projets',
    'nav.about': 'À propos',
    'nav.contact': 'Contact',

    // Hero
    'hero.greeting': 'Centrale Lille · IA & science des données',
    'hero.title': 'Astyan Martin',
    'hero.subtitle':
      "Élève-ingénieur à Centrale Lille, spécialisé en IA, algorithmes et conception matérielle.",
    'hero.cta': 'Découvrir mes projets',
    'hero.cvCta': 'Voir mon CV',

    // Projects
    'projects.title': 'Mes Projets',
    'projects.subtitle':
      'Une sélection de projets techniques mêlant exploration et innovation.',
    'projects.viewAll': 'Voir tous les projets',
    'projects.readMore': 'Lire plus',
    'projects.filter.all': 'Tous',

    // Project detail
    'project.backToProjects': 'Retour aux projets',
    'project.liveDemo': 'Voir le projet',
    'project.sourceCode': 'Code source',
    'project.privateRepo': 'Dépôt privé',
    'project.impact': 'Résultats & Impact',
    'project.summary.label': 'En résumé',
    'project.readingTime': 'min de lecture',

    // Contact
    'contact.title': 'Me Contacter',
    'contact.subtitle': 'Intéressé par mon profil ou envie de discuter d\'un projet ?',
    'contact.cta': 'Envoyer un email',
    'contact.copyEmail': "Copier l'email",
    'contact.emailCopied': 'Email copié !',
    'contact.or': 'ou retrouvez-moi sur',
    'contact.viewCv': 'Voir mon CV',
    'contact.downloadCv': 'Télécharger mon CV',
    'contact.availability': 'Ouvert aux opportunités professionnelles',
    'contact.emailSubject': 'Contact depuis votre portfolio',

    // Footer
    'footer.rights': 'Tous droits réservés.',

    // 404
    '404.title': 'Page non trouvée',
    '404.description': "La page que vous cherchez n'existe pas.",
    '404.backHome': "Retour à l'accueil",
    '404.viewProjects': 'Voir les projets',
    '404.contact': 'Me contacter',

    // Similar Projects
    'similar.title': 'Ces projets pourraient vous intéresser',
    'similar.titleSingular': 'Ce projet pourrait vous intéresser',

    // Hero (extended)
    'hero.description': "Élève-ingénieur à Centrale Lille, spécialisé en intelligence artificielle et science des données. Ce portfolio rassemble mes projets les plus significatifs, de la modélisation IA à la conception matérielle.",

    // Projects (extended)
    'projects.otherTitle': 'Autres Projets',
    'projects.noResults': 'Aucun projet ne correspond à ces filtres.',

    // Tech Stack
    'techstack.title': 'Stack Technique',
    'techstack.subtitle': "Un ensemble de technologies maîtrisées pour concevoir, optimiser et déployer des solutions techniques innovantes.",

    // Timeline
    'timeline.title': 'Mon Parcours',
    'timeline.subtitle': "De la classe préparatoire à l'ingénierie, avec des expériences en IA et développement.",
    'timeline.educationTitle': 'Formation',
    'timeline.internshipsTitle': 'Stages',
    'timeline.upcoming': 'À venir',

    // Spotlight
    'spotlight.label': 'Projet à la Une',
    'spotlight.btn': 'Voir le projet en détails',

    // Filters
    'filters.allYears': 'Toutes',
    'filters.yearLabel': 'Période',
    'filters.tagsLabel': 'Tags',
    'filters.project': 'projet',
    'filters.projects': 'projets',
    'filters.reset': 'Réinitialiser',

    // CTA Card
    'cta.title': 'Découvrir tous mes projets',
    'cta.description': "Explorez l'ensemble de mes réalisations techniques et innovations",
    'cta.button': 'Voir tous les projets',

    // Table of Contents
    'toc.title': 'Sommaire',

    // Months
    'month.1': 'Janvier',
    'month.2': 'Février',
    'month.3': 'Mars',
    'month.4': 'Avril',
    'month.5': 'Mai',
    'month.6': 'Juin',
    'month.7': 'Juillet',
    'month.8': 'Août',
    'month.9': 'Septembre',
    'month.10': 'Octobre',
    'month.11': 'Novembre',
    'month.12': 'Décembre',

  },
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.projects': 'Projects',
    'nav.about': 'About',
    'nav.contact': 'Contact',

    // Hero
    'hero.greeting': 'Centrale Lille · AI & Data Science',
    'hero.title': 'Astyan Martin',
    'hero.subtitle':
      'Engineering student at Centrale Lille, focused on AI, algorithms and hardware design.',
    'hero.cta': 'Discover my projects',
    'hero.cvCta': 'View my Resume',

    // Projects
    'projects.title': 'My Projects',
    'projects.subtitle':
      'A selection of technical projects combining exploration and innovation.',
    'projects.viewAll': 'View all projects',
    'projects.readMore': 'Read more',
    'projects.filter.all': 'All',

    // Project detail
    'project.backToProjects': 'Back to projects',
    'project.liveDemo': 'Live demo',
    'project.sourceCode': 'Source code',
    'project.privateRepo': 'Private repository',
    'project.impact': 'Results & Impact',
    'project.summary.label': 'In a nutshell',
    'project.readingTime': 'min read',

    // Contact
    'contact.title': 'Get in Touch',
    'contact.subtitle': 'Interested in my profile or want to discuss a project?',
    'contact.cta': 'Send an email',
    'contact.copyEmail': 'Copy email',
    'contact.emailCopied': 'Email copied!',
    'contact.or': 'or find me on',
    'contact.viewCv': 'View my Resume',
    'contact.downloadCv': 'Download my Resume',
    'contact.availability': 'Open to professional opportunities',
    'contact.emailSubject': 'Contact from your portfolio',

    // Footer
    'footer.rights': 'All rights reserved.',

    // 404
    '404.title': 'Page not found',
    '404.description': "The page you're looking for doesn't exist.",
    '404.backHome': 'Back to home',
    '404.viewProjects': 'View projects',
    '404.contact': 'Contact me',

    // Similar Projects
    'similar.title': 'These projects might interest you',
    'similar.titleSingular': 'This project might interest you',

    // Hero (extended)
    'hero.description': 'Engineering student at Centrale Lille, specializing in artificial intelligence and data science. This portfolio showcases my most significant projects, from AI modeling to hardware design.',

    // Projects (extended)
    'projects.otherTitle': 'Other Projects',
    'projects.noResults': 'No projects match these filters.',

    // Tech Stack
    'techstack.title': 'Tech Stack',
    'techstack.subtitle': 'A mastered set of technologies to design, optimize, and deploy innovative technical solutions.',

    // Timeline
    'timeline.title': 'My Journey',
    'timeline.subtitle': 'From preparatory classes to engineering school, with experience in AI and development.',
    'timeline.educationTitle': 'Education',
    'timeline.internshipsTitle': 'Internships',
    'timeline.upcoming': 'Upcoming',

    // Spotlight
    'spotlight.label': 'Featured Project',
    'spotlight.btn': 'View project details',

    // Filters
    'filters.allYears': 'All',
    'filters.yearLabel': 'Period',
    'filters.tagsLabel': 'Tags',
    'filters.project': 'project',
    'filters.projects': 'projects',
    'filters.reset': 'Reset',

    // CTA Card
    'cta.title': 'Discover all my projects',
    'cta.description': 'Explore all my technical achievements and innovations',
    'cta.button': 'View all projects',

    // Table of Contents
    'toc.title': 'Table of Contents',

    // Months
    'month.1': 'January',
    'month.2': 'February',
    'month.3': 'March',
    'month.4': 'April',
    'month.5': 'May',
    'month.6': 'June',
    'month.7': 'July',
    'month.8': 'August',
    'month.9': 'September',
    'month.10': 'October',
    'month.11': 'November',
    'month.12': 'December',

  },
} as const;
