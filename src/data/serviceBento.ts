import type { Service } from "./services";

export type ServiceBentoVisual =
  | "artisan"
  | "frontend"
  | "professional"
  | "refonte"
  | "seo"
  | "vitrine";

export type ServiceBentoItem = {
  description: string;
  href: string;
  /** Puces affichées sous la description (libellés des prestations). */
  tags: string[];
  title: string;
  visual: ServiceBentoVisual;
};

const serviceBentoCopy: Record<
  string,
  Pick<ServiceBentoItem, "description" | "tags" | "title" | "visual">
> = {
  "creation-site-internet-artisan": {
    description:
      "Un site local qui met en avant vos prestations, vos réalisations, votre zone d'intervention et la demande de devis.",
    tags: [
      "Savoir-faire clair",
      "Réalisations valorisées",
      "SEO local",
      "Demande de devis",
    ],
    title: "Site internet artisan",
    visual: "artisan",
  },
  "creation-site-internet-professionnel": {
    description:
      "Une présence plus complète pour structurer vos services, vos preuves, vos pages clés et une base technique durable.",
    tags: [
      "Offre clarifiée",
      "Design sur mesure",
      "SEO technique",
      "Contact qualifié",
    ],
    title: "Site internet professionnel",
    visual: "professional",
  },
  "creation-site-vitrine": {
    description:
      "Du cadrage à la mise en ligne, je construis une présence claire, rapide et crédible, avec un parcours pensé pour déclencher le contact.",
    tags: [
      "Structure des pages",
      "Design responsive",
      "Parcours de contact",
      "Chargement rapide",
      "SEO technique",
      "Mise en ligne",
    ],
    title: "Création de site vitrine",
    visual: "vitrine",
  },
  "developpeur-web-freelance": {
    description:
      "J'intègre des maquettes, corrige les états d'interface, le responsive, l'accessibilité et la performance sans casser votre produit.",
    tags: [
      "Intégration Figma",
      "React / Next.js",
      "Composants front-end",
      "États d'interface",
      "Performance",
    ],
    title: "Renfort front-end",
    visual: "frontend",
  },
  "refonte-site-internet": {
    description:
      "Je pars de l'existant : ce qui rassure, ce qui bloque, ce qui ralentit. Puis on reconstruit une expérience plus lisible et plus crédible.",
    tags: [
      "Audit existant",
      "Design modernisé",
      "Performance",
      "SEO préservé",
      "Redirections utiles",
    ],
    title: "Refonte de site internet",
    visual: "refonte",
  },
};

const MAX_FALLBACK_TAGS = 5;

export const createServiceBentoItem = (service: Service): ServiceBentoItem => {
  const copy = serviceBentoCopy[service.slug] ?? {
    description: service.description,
    tags: (service.capabilities ?? [])
      .slice(0, MAX_FALLBACK_TAGS)
      .map((capability) => capability.label),
    title: service.title,
    visual: "vitrine" as const,
  };

  return {
    ...copy,
    href: service.rootPath ?? `/services/${service.slug}/`,
  };
};

export const servicesOverviewBentoItems = [
  {
    ...serviceBentoCopy["creation-site-vitrine"],
    href: "/creation-site-vitrine/",
  },
  {
    ...serviceBentoCopy["refonte-site-internet"],
    href: "/refonte-site-internet/",
  },
  {
    ...serviceBentoCopy["developpeur-web-freelance"],
    href: "/services/developpeur-web-freelance/",
  },
  {
    description:
      "Structure, vitesse, métadonnées, formulaires et mise en ligne : je pose une base propre pour être trouvé, compris et contacté.",
    href: "/#tarifs",
    tags: [
      "Structure",
      "Vitesse",
      "Métadonnées",
      "Formulaires",
      "Mise en ligne",
    ],
    title: "SEO & mise en ligne",
    visual: "seo",
  },
  {
    ...serviceBentoCopy["creation-site-internet-artisan"],
    href: "/creation-site-internet-artisan/",
  },
  {
    ...serviceBentoCopy["creation-site-internet-professionnel"],
    href: "/creation-site-internet-professionnel/",
  },
] satisfies ServiceBentoItem[];
