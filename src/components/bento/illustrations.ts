/**
 * Illustrations isométriques au trait des cartes bento services.
 *
 * Chaque scène est décrite dans un repère au sol (x vers le bas-droite,
 * y vers le bas-gauche, z vers le haut) puis projetée en coordonnées SVG.
 * `BentoIllustration.astro` se contente de dessiner les primitives obtenues.
 * Les objets sont listés du plus lointain au plus proche (ordre de peinture).
 */

import type { ServiceBentoVisual } from "@/data/serviceBento";

/** Cadre visible : les lignes de fuite en sortent volontairement. */
export const ILLUSTRATION_VIEW_BOX = "50 24 260 176";

/**
 * - line / dim : trait seul, vif ou discret
 * - dash : pointillé discret
 * - zone : pointillé à la couleur d'accent
 * - card : plan opaque (couleur de la carte) avec contour
 * - face : flanc d'un volume
 * - solid / soft : aplat vif ou discret, sans contour
 * - accent : aplat à la couleur d'accent
 */
export type IllustrationTone =
  | "accent"
  | "card"
  | "dash"
  | "dim"
  | "face"
  | "line"
  | "soft"
  | "solid"
  | "zone";

export type IllustrationShape =
  | { kind: "poly"; points: string; tone: IllustrationTone }
  | {
      kind: "line";
      tone: IllustrationTone;
      x1: number;
      x2: number;
      y1: number;
      y2: number;
    }
  | {
      cx: number;
      cy: number;
      kind: "ellipse";
      rx: number;
      ry: number;
      tone: IllustrationTone;
    };

export type IllustrationScene = {
  /** Décor fixe. */
  base: IllustrationShape[];
  /** Éléments qui se soulèvent légèrement au survol de la carte. */
  lift: IllustrationShape[];
};

type Point3 = [x: number, y: number, z: number];

const ISO_X = 0.866;
const ISO_Y = 0.5;
/** Un cercle posé au sol devient une ellipse de ces demi-axes (pour r = 1). */
const RING_RX = 1.2247;
const RING_RY = Math.SQRT1_2;
const HANDLE_RADIUS = 2.5;

const round = (value: number) => Math.round(value * 10) / 10;

const createProjection = (originX: number, originY: number) => {
  const project = ([x, y, z]: Point3): [number, number] => [
    round(originX + (x - y) * ISO_X),
    round(originY + (x + y) * ISO_Y - z),
  ];

  const poly = (
    points: Point3[],
    tone: IllustrationTone
  ): IllustrationShape => ({
    kind: "poly",
    points: points.map((point) => project(point).join(",")).join(" "),
    tone,
  });

  /** Rectangle horizontal à la hauteur z. */
  const plane = (
    x: number,
    y: number,
    width: number,
    depth: number,
    z: number,
    tone: IllustrationTone
  ) =>
    poly(
      [
        [x, y, z],
        [x + width, y, z],
        [x + width, y + depth, z],
        [x, y + depth, z],
      ],
      tone
    );

  /** Volume : les deux flancs visibles puis le dessus. */
  const box = (
    x: number,
    y: number,
    width: number,
    depth: number,
    z0: number,
    z1: number,
    top: IllustrationTone = "card"
  ): IllustrationShape[] => [
    poly(
      [
        [x, y + depth, z0],
        [x + width, y + depth, z0],
        [x + width, y + depth, z1],
        [x, y + depth, z1],
      ],
      "face"
    ),
    poly(
      [
        [x + width, y, z0],
        [x + width, y + depth, z0],
        [x + width, y + depth, z1],
        [x + width, y, z1],
      ],
      "face"
    ),
    plane(x, y, width, depth, z1, top),
  ];

  const segment = (
    from: Point3,
    to: Point3,
    tone: IllustrationTone
  ): IllustrationShape => {
    const [x1, y1] = project(from);
    const [x2, y2] = project(to);
    return { kind: "line", tone, x1, x2, y1, y2 };
  };

  /** Petite poignée carrée, dessinée face à l'écran. */
  const handle = (x: number, y: number, z: number): IllustrationShape => {
    const [cx, cy] = project([x, y, z]);
    const corners = [
      [cx - HANDLE_RADIUS, cy - HANDLE_RADIUS],
      [cx + HANDLE_RADIUS, cy - HANDLE_RADIUS],
      [cx + HANDLE_RADIUS, cy + HANDLE_RADIUS],
      [cx - HANDLE_RADIUS, cy + HANDLE_RADIUS],
    ];
    return {
      kind: "poly",
      points: corners.map(([px, py]) => `${round(px)},${round(py)}`).join(" "),
      tone: "solid",
    };
  };

  const handles = (
    x: number,
    y: number,
    width: number,
    depth: number,
    z: number
  ) => [
    handle(x, y, z),
    handle(x + width, y, z),
    handle(x + width, y + depth, z),
    handle(x, y + depth, z),
  ];

  /** Cercle posé à plat à la hauteur z. */
  const ring = (
    x: number,
    y: number,
    radius: number,
    z: number,
    tone: IllustrationTone
  ): IllustrationShape => {
    const [cx, cy] = project([x, y, z]);
    return {
      cx,
      cy,
      kind: "ellipse",
      rx: round(radius * RING_RX),
      ry: round(radius * RING_RY),
      tone,
    };
  };

  /** Disque face à l'écran. */
  const disc = (
    at: Point3,
    radius: number,
    tone: IllustrationTone
  ): IllustrationShape => {
    const [cx, cy] = project(at);
    return { cx, cy, kind: "ellipse", rx: radius, ry: radius, tone };
  };

  /** Loupe face à l'écran : un cercle et son manche en diagonale. */
  const magnifier = (at: Point3): IllustrationShape[] => {
    const [cx, cy] = project(at);
    const radius = 10;
    const start = radius * Math.SQRT1_2;
    return [
      { cx, cy, kind: "ellipse", rx: radius, ry: radius, tone: "line" },
      {
        kind: "line",
        tone: "line",
        x1: round(cx + start),
        x2: round(cx + start + 9),
        y1: round(cy + start),
        y2: round(cy + start + 9),
      },
    ];
  };

  return { box, disc, handles, magnifier, plane, ring, segment };
};

/** Une page web soulevée au-dessus de son emprise, bouton de contact en relief. */
const vitrine = (): IllustrationScene => {
  const { box, disc, handles, plane, segment } = createProjection(176, 128);
  const z = 34;

  return {
    base: [
      plane(-62, -46, 124, 92, 0, "dash"),
      segment([-62, 46, 0], [-62, 46, z], "dash"),
      segment([62, 46, 0], [62, 46, z], "dash"),
      segment([62, -46, 0], [62, -46, z], "dash"),
      segment([62, -46, z], [62, -210, z], "dim"),
    ],
    lift: [
      plane(-62, -46, 124, 92, z, "card"),
      segment([-62, -30, z], [62, -30, z], "dim"),
      plane(-56, -41, 5, 5, z, "soft"),
      plane(-48, -41, 5, 5, z, "soft"),
      plane(-40, -41, 5, 5, z, "soft"),
      plane(-26, -42, 60, 7, z, "soft"),
      plane(-50, -20, 56, 8, z, "solid"),
      plane(-50, -7, 40, 5, z, "soft"),
      plane(-50, 2, 46, 5, z, "soft"),
      plane(18, -20, 32, 52, z, "soft"),
      plane(18, -20, 32, 52, z, "dim"),
      ...box(-50, 18, 34, 13, z, z + 6, "accent"),
      segment([-33, 24, z + 6], [-33, 24, z + 34], "dash"),
      disc([-33, 24, z + 36], 3, "solid"),
      ...handles(-62, -46, 124, 92, z),
    ],
  };
};

/** L'ancien site reste au sol en pointillé, la nouvelle version s'en détache. */
const refonte = (): IllustrationScene => {
  const { box, handles, plane, segment } = createProjection(174, 124);
  const z = 30;

  return {
    base: [
      plane(-30, 20, 80, 60, 0, "dash"),
      plane(-22, 27, 30, 6, 0, "soft"),
      plane(-18, 39, 52, 4, 0, "soft"),
      plane(-24, 49, 20, 4, 0, "soft"),
      plane(12, 54, 28, 16, 0, "soft"),
      plane(-14, 60, 16, 12, 0, "dim"),
      segment([50, 20, 0], [50, -2, z], "dash"),
      segment([-30, 80, 0], [-40, -2, z], "dash"),
      segment([50, -70, z], [50, -220, z], "dim"),
    ],
    lift: [
      plane(-40, -70, 90, 68, z, "card"),
      segment([-40, -57, z], [50, -57, z], "dim"),
      plane(-34, -66, 5, 5, z, "soft"),
      plane(-26, -66, 5, 5, z, "soft"),
      plane(-30, -48, 44, 8, z, "solid"),
      plane(-30, -35, 62, 5, z, "soft"),
      plane(-30, -26, 50, 5, z, "soft"),
      ...box(-30, -15, 30, 10, z, z + 6, "accent"),
      plane(12, -15, 28, 10, z, "dim"),
      ...handles(-40, -70, 90, 68, z),
    ],
  };
};

/** La même interface déclinée sur trois écrans, un composant au-dessus. */
const frontend = (): IllustrationScene => {
  const { box, handles, plane, segment } = createProjection(176, 118);
  const top = 5;

  return {
    base: [
      segment([-98, 24, 0], [98, 24, 0], "dash"),
      segment([-98, -52, 0], [98, -52, 0], "dash"),
      // Écran large
      ...box(-90, -45, 84, 62, 0, top),
      segment([-90, -33, top], [-6, -33, top], "dim"),
      plane(-82, -27, 40, 7, top, "solid"),
      plane(-82, -15, 30, 4, top, "soft"),
      plane(-82, -8, 34, 4, top, "soft"),
      plane(-36, -27, 24, 38, top, "soft"),
      ...box(-82, 2, 22, 9, top, top + 4, "accent"),
      // Tablette
      ...box(8, -28, 40, 54, 0, top),
      segment([8, -18, top], [48, -18, top], "dim"),
      plane(14, -12, 28, 6, top, "solid"),
      plane(14, -2, 22, 4, top, "soft"),
      plane(14, 5, 28, 8, top, "soft"),
      ...box(14, 16, 18, 6, top, top + 4, "accent"),
      // Mobile
      ...box(62, -8, 22, 40, 0, top),
      segment([62, -1, top], [84, -1, top], "dim"),
      plane(65, 3, 16, 5, top, "solid"),
      plane(65, 11, 12, 3, top, "soft"),
      plane(65, 16, 16, 5, top, "soft"),
      ...box(65, 24, 12, 4, top, top + 3, "accent"),
      segment([28, -1, top], [28, -1, 40], "dash"),
      segment([46, -62, 40], [46, -200, 40], "dim"),
    ],
    lift: [
      plane(10, -62, 36, 24, 40, "card"),
      plane(16, -56, 6, 6, 40, "solid"),
      plane(26, -56, 14, 4, 40, "soft"),
      plane(16, -46, 24, 4, 40, "soft"),
      ...handles(10, -62, 36, 24, 40),
    ],
  };
};

/** Trois résultats en marches : la ligne du client est la plus haute. */
const seo = (): IllustrationScene => {
  const { box, handles, magnifier, plane, segment } = createProjection(
    184,
    134
  );
  const first = 40;
  const second = 22;
  const third = 8;

  return {
    base: [
      plane(-70, -52, 140, 108, 0, "dash"),
      ...box(-58, -40, 116, 24, 0, first),
      plane(-50, -33, 10, 10, first, "accent"),
      plane(-34, -33, 56, 5, first, "solid"),
      plane(-34, -24, 38, 4, first, "soft"),
      ...box(-58, -10, 116, 24, 0, second),
      plane(-50, -3, 10, 10, second, "soft"),
      plane(-34, -3, 46, 5, second, "soft"),
      plane(-34, 6, 30, 4, second, "soft"),
      ...box(-58, 20, 116, 24, 0, third),
      plane(-50, 27, 10, 10, third, "soft"),
      plane(-34, 27, 50, 5, third, "soft"),
      plane(-34, 36, 26, 4, third, "soft"),
      segment([42, -28, first], [42, -28, 74], "dash"),
      segment([52, -38, 74], [52, -200, 74], "dim"),
    ],
    lift: [
      plane(32, -38, 20, 20, 74, "card"),
      plane(38, -32, 8, 8, 74, "solid"),
      ...handles(32, -38, 20, 20, 74),
      // Loupe
      ...magnifier([-78, 62, 30]),
    ],
  };
};

/** Un quartier, une zone d'intervention en pointillé et le repère de l'artisan. */
const artisan = (): IllustrationScene => {
  const { box, disc, handles, plane, ring, segment } = createProjection(
    178,
    126
  );

  return {
    base: [
      plane(-72, -52, 144, 104, 0, "card"),
      segment([-10, -52, 0], [-10, 52, 0], "dim"),
      segment([-72, 8, 0], [72, 8, 0], "dim"),
      ring(-10, 8, 40, 0, "zone"),
      ...box(-64, -10, 20, 16, 0, 10),
      ...box(-56, 24, 22, 18, 0, 8),
      ...box(26, -38, 26, 20, 0, 14),
      ...box(36, 26, 20, 16, 0, 12),
      ring(-10, 8, 4, 0, "solid"),
      ...handles(-72, -52, 144, 104, 0),
      segment([39, -28, 14], [39, -28, 50], "dash"),
      segment([58, -40, 50], [58, -200, 50], "dim"),
    ],
    lift: [
      // Étiquette « demande de devis »
      plane(24, -40, 34, 20, 50, "card"),
      plane(29, -35, 6, 6, 50, "accent"),
      plane(38, -35, 14, 4, 50, "soft"),
      plane(29, -26, 22, 4, 50, "soft"),
      ...handles(24, -40, 34, 20, 50),
      // Repère
      segment([-10, 8, 0], [-10, 8, 38], "line"),
      disc([-10, 8, 46], 10, "solid"),
      disc([-10, 8, 46], 3.5, "accent"),
    ],
  };
};

/** Une arborescence : la page d'accueil mène aux pages clés, contact en avant. */
const professional = (): IllustrationScene => {
  const { box, handles, plane, segment } = createProjection(172, 114);
  const top = 8;

  const tile = (x: number, highlighted: boolean) => [
    ...box(x, 8, 40, 30, 0, top, highlighted ? "accent" : "card"),
    plane(x + 6, 14, 6, 6, top, highlighted ? "solid" : "soft"),
    plane(x + 6, 24, 26, 4, top, highlighted ? "solid" : "soft"),
    plane(x + 6, 31, 18, 3, top, highlighted ? "solid" : "soft"),
  ];

  return {
    base: [
      plane(-78, -70, 156, 116, 0, "dash"),
      segment([0, -34, 0], [0, -12, 0], "line"),
      segment([-54, -12, 0], [54, -12, 0], "line"),
      segment([-54, -12, 0], [-54, 8, 0], "line"),
      segment([0, -12, 0], [0, 8, 0], "line"),
      segment([54, -12, 0], [54, 8, 0], "line"),
      ...box(-22, -62, 44, 28, 0, top),
      plane(-16, -56, 6, 6, top, "solid"),
      plane(-6, -56, 22, 4, top, "soft"),
      plane(-16, -46, 30, 4, top, "soft"),
      ...tile(-74, false),
      ...tile(-20, false),
      ...handles(-78, -70, 156, 116, 0),
      segment([78, -70, 0], [78, -220, 0], "dim"),
    ],
    lift: tile(34, true),
  };
};

const scenes: Record<ServiceBentoVisual, () => IllustrationScene> = {
  artisan,
  frontend,
  professional,
  refonte,
  seo,
  vitrine,
};

export const getIllustrationScene = (visual: ServiceBentoVisual) =>
  scenes[visual]();
