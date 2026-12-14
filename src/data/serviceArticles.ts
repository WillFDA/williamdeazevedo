/**
 * Maillage articles ↔ pages services.
 *
 * - `serviceReadings` : articles proposés dans le bloc « À lire avant de vous
 *   lancer » de chaque page service, par ordre de priorité. Seuls les articles
 *   publiés sont affichés (les brouillons apparaîtront d'eux-mêmes une fois
 *   publiés). Si moins de 2 articles sont disponibles, le bloc complète avec
 *   des articles qui partagent un des `fallbackTags`.
 * - `articleServices` : service placé en tête du bento en bas d'un article,
 *   par ordre de priorité (le premier service existant est utilisé). Le bento
 *   est complété par les `relatedServices` de ce service.
 */
export type ServiceReading = {
  articles: string[];
  fallbackTags: string[];
};

export const serviceReadings: Record<string, ServiceReading> = {
  "creation-site-vitrine": {
    articles: [
      "site-600-euros-vs-site-2000-euros",
      "hebergement-site-vitrine",
      "prix-site-vitrine",
      "site-one-page",
      "exemples-sites-vitrines",
      "audit-seo",
    ],
    fallbackTags: ["site vitrine"],
  },
  "refonte-site-internet": {
    articles: [
      "changer-prestataire-web",
      "prix-refonte-site-internet",
      "audit-seo",
      "site-responsive",
    ],
    fallbackTags: ["refonte"],
  },
  "developpeur-web-freelance": {
    articles: [
      "choisir-developpeur-web",
      "site-600-euros-vs-site-2000-euros",
      "application-metier-sur-mesure-btp",
    ],
    fallbackTags: ["tpe"],
  },
  "creation-site-internet-artisan": {
    articles: [
      "fiche-google-my-business-artisan",
      "widget-avis-google",
      "mentions-legales-site-internet-professionnel",
    ],
    fallbackTags: ["artisan"],
  },
  "creation-site-internet-professionnel": {
    articles: [
      "mentions-legales-site-internet-professionnel",
      "charte-graphique-entreprise",
      "cahier-des-charges-site-internet",
      "site-600-euros-vs-site-2000-euros",
    ],
    fallbackTags: ["tpe"],
  },
  // Pages proposées dans des PR séparées : sans effet tant qu'elles n'existent pas.
  "creation-site-internet-yvelines": {
    articles: [
      "fiche-google-my-business-artisan",
      "widget-avis-google",
      "audit-seo",
    ],
    fallbackTags: ["artisan"],
  },
  "developpement-sur-mesure": {
    // L'article application-metier-sur-mesure-btp est déjà lié par la preuve
    // de cette page : pas de doublon ici.
    articles: [
      "choisir-developpeur-web",
      "cahier-des-charges-site-internet",
      "site-600-euros-vs-site-2000-euros",
    ],
    // Pas de repli : le tag « tpe » ramènerait l'article Réglet en doublon.
    fallbackTags: [],
  },
};

export const articleServices: Record<string, string[]> = {
  "adresse-mail-professionnelle": ["creation-site-internet-professionnel"],
  "application-metier-sur-mesure-btp": [
    "developpement-sur-mesure",
    "developpeur-web-freelance",
  ],
  "arborescence-site-web": ["creation-site-vitrine"],
  "audit-seo": ["creation-site-vitrine"],
  "bandeau-cookies": ["creation-site-internet-professionnel"],
  "cahier-des-charges-site-internet": ["creation-site-vitrine"],
  "changer-prestataire-web": ["refonte-site-internet"],
  "charte-graphique-entreprise": ["creation-site-internet-professionnel"],
  "choisir-developpeur-web": ["creation-site-vitrine"],
  "exemples-sites-vitrines": ["creation-site-vitrine"],
  "fiche-google-my-business-artisan": ["creation-site-internet-artisan"],
  "hebergement-site-vitrine": ["creation-site-vitrine"],
  "maintenance-site-web": ["refonte-site-internet"],
  "maquette-site-web": ["creation-site-vitrine"],
  "mentions-legales-site-internet-professionnel": [
    "creation-site-internet-professionnel",
  ],
  "onestack-framework-one": [
    "developpement-sur-mesure",
    "developpeur-web-freelance",
  ],
  "prix-refonte-site-internet": ["refonte-site-internet"],
  "prix-site-vitrine": ["creation-site-vitrine"],
  "redirection-301": ["refonte-site-internet"],
  "rgpd-formulaire-de-contact": ["refonte-site-internet"],
  "seo-local": ["creation-site-internet-artisan"],
  "site-600-euros-vs-site-2000-euros": ["creation-site-vitrine"],
  "site-non-securise": ["refonte-site-internet"],
  "site-one-page": ["creation-site-vitrine"],
  "site-pas-sur-google": ["refonte-site-internet"],
  "site-responsive": ["refonte-site-internet"],
  "widget-avis-google": ["creation-site-vitrine"],
  "wix-ou-wordpress": ["creation-site-vitrine"],
  // premier-side-project-motivai : projet personnel, pas d'encart service.
};
