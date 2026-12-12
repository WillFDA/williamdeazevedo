/**
 * Illustrations isométriques au trait des cartes bento services.
 *
 * Chaque scène est décrite dans un repère au sol (x vers le bas-droite,
 * y vers le bas-gauche, z vers le haut) puis projetée en coordonnées SVG.
 * `BentoIllustration.astro` se contente de dessiner les primitives obtenues.
 *
 * Une scène est une pile de pièces, listées de la plus lointaine à la plus
 * proche (ordre de peinture). Les pièces nommées sont animées avec Motion par
 * `src/scripts/animations/bento/` ; les déplacements dont l'animation a besoin
 * sont calculés ici et passés en `data-*`. La pose dessinée est l'image fixe
 * affichée sans JavaScript ou avec `prefers-reduced-motion`.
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
 * - guide : ligne de fuite très discrète
 * - handle : poignée carrée (fond clair, contour)
 * - spark : poignée à la couleur d'accent, qui parcourt une ligne
 * - pulse : onde à la couleur d'accent
 * - cursor : pointeur de souris
 */
export type IllustrationTone =
  | "accent"
  | "card"
  | "cursor"
  | "dash"
  | "dim"
  | "face"
  | "guide"
  | "handle"
  | "line"
  | "pulse"
  | "soft"
  | "solid"
  | "spark"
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

type Offset = [dx: number, dy: number];

export type IllustrationPart = {
  /** Zone visible de la pièce (points d'un polygone), pour un volume qui sort du sol. */
  clip?: string;
  /** Nombres lus par l'animation (déplacements à l'écran, en unités du dessin). */
  data?: Record<string, number>;
  /** Pièce absente de l'image fixe : elle n'apparaît que pendant l'animation. */
  ghost?: boolean;
  /** Nom lu par l'animation (`data-part`). */
  name?: string;
  shapes: IllustrationShape[];
};

export type IllustrationScene = IllustrationPart[];

type Point3 = [x: number, y: number, z: number];

const ISO_X = 0.866;
const ISO_Y = 0.5;
/** Un cercle posé au sol devient une ellipse de ces demi-axes (pour r = 1). */
const RING_RX = 1.2247;
const RING_RY = Math.SQRT1_2;
const HANDLE_RADIUS = 2.5;
const GUIDE_REACH = 900;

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
  const handle = (
    x: number,
    y: number,
    z: number,
    tone: IllustrationTone = "handle"
  ): IllustrationShape => {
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
      tone,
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

  /** Déplacement à l'écran d'un déplacement dans le repère de la scène. */
  const shift = (dx: number, dy: number, dz = 0): Offset => [
    round((dx - dy) * ISO_X),
    round((dx + dy) * ISO_Y - dz),
  ];

  /** Deux lignes de fuite au sol, qui sortent largement du cadre. */
  const guides = (x: number, y: number): IllustrationShape[] => [
    segment([-GUIDE_REACH, y, 0], [GUIDE_REACH, y, 0], "guide"),
    segment([x, -GUIDE_REACH, 0], [x, GUIDE_REACH, 0], "guide"),
  ];

  /** Pointeur de souris face à l'écran, la pointe sur `at`. */
  const pointer = (at: Point3): IllustrationShape => {
    const [px, py] = project(at);
    const outline = [
      [0, 0],
      [0, 14],
      [3.8, 10.4],
      [6.4, 16],
      [8.6, 15],
      [6, 9.6],
      [10.6, 9.6],
    ];
    return {
      kind: "poly",
      points: outline
        .map(([dx, dy]) => `${round(px + dx)},${round(py + dy)}`)
        .join(" "),
      tone: "cursor",
    };
  };

  /** Contour au sol sous lequel un volume en train de monter reste caché. */
  const groundClip = (x: number, y: number, width: number, depth: number) => {
    const [leftX, leftY] = project([x, y + depth, 0]);
    const [frontX, frontY] = project([x + width, y + depth, 0]);
    const [rightX, rightY] = project([x + width, y, 0]);
    return [
      [leftX, leftY],
      [frontX, frontY],
      [rightX, rightY],
      [rightX, -GUIDE_REACH],
      [leftX, -GUIDE_REACH],
    ]
      .map((point) => point.join(","))
      .join(" ");
  };

  return {
    box,
    disc,
    groundClip,
    guides,
    handle,
    handles,
    magnifier,
    plane,
    pointer,
    ring,
    segment,
    shift,
  };
};

/** La page se monte, le visiteur clique sur le bouton, la demande part. */
const vitrine = (): IllustrationScene => {
  const { box, guides, handle, plane, pointer, ring, segment, shift } =
    createProjection(176, 128);
  const z = 34;
  const [sendX, sendY] = shift(20, -150, 26);
  const [riseX, riseY] = shift(0, 0, -z);

  return [
    {
      name: "ground",
      shapes: [...guides(62, 46), plane(-62, -46, 124, 92, 0, "dash")],
    },
    {
      name: "legs",
      shapes: [
        segment([-62, 46, 0], [-62, 46, z], "dash"),
        segment([62, 46, 0], [62, 46, z], "dash"),
        segment([62, -46, 0], [62, -46, z], "dash"),
      ],
    },
    {
      data: { x: riseX, y: riseY },
      name: "page",
      shapes: [
        segment([62, -46, z], [62, -GUIDE_REACH, z], "dim"),
        plane(-62, -46, 124, 92, z, "card"),
        segment([-62, -30, z], [62, -30, z], "dim"),
      ],
    },
    {
      name: "block",
      shapes: [
        plane(-56, -41, 5, 5, z, "soft"),
        plane(-48, -41, 5, 5, z, "soft"),
        plane(-40, -41, 5, 5, z, "soft"),
      ],
    },
    { name: "block", shapes: [plane(-26, -42, 60, 7, z, "soft")] },
    { name: "block", shapes: [plane(-50, -20, 56, 8, z, "solid")] },
    { name: "block", shapes: [plane(-50, -7, 40, 5, z, "soft")] },
    { name: "block", shapes: [plane(-50, 2, 46, 5, z, "soft")] },
    {
      name: "block",
      shapes: [
        plane(18, -20, 32, 52, z, "soft"),
        plane(18, -20, 32, 52, z, "dim"),
      ],
    },
    { name: "handle", shapes: [handle(-62, -46, z)] },
    { name: "handle", shapes: [handle(62, -46, z)] },
    { name: "handle", shapes: [handle(-62, 46, z)] },
    { name: "handle", shapes: [handle(62, 46, z)] },
    { ghost: true, name: "ripple", shapes: [ring(-33, 24, 16, z, "pulse")] },
    { name: "cta", shapes: box(-50, 18, 34, 13, z, z + 6, "accent") },
    {
      data: { x: sendX, y: sendY },
      ghost: true,
      name: "message",
      shapes: [
        plane(-43, 16, 20, 14, z + 16, "card"),
        plane(-40, 19, 5, 5, z + 16, "accent"),
        plane(-33, 19, 7, 3, z + 16, "soft"),
        plane(-40, 25, 14, 3, z + 16, "soft"),
      ],
    },
    { name: "cursor", shapes: [pointer([-30, 26, z + 6])] },
  ];
};

/** Les blocs de l'ancien site quittent le sol et se rangent sur la nouvelle page. */
const refonte = (): IllustrationScene => {
  const { box, guides, handle, plane, segment, shift } = createProjection(
    174,
    124
  );
  const z = 30;

  /** Bloc rangé sur la nouvelle page, qui part de sa place sur l'ancienne. */
  const mover = (
    shapes: IllustrationShape[],
    to: [x: number, y: number],
    from: [x: number, y: number],
    lift = 0
  ): IllustrationPart => {
    const [x, y] = shift(from[0] - to[0], from[1] - to[1], -z - lift);
    return { data: { x, y }, name: "mover", shapes };
  };

  return [
    {
      name: "ground",
      shapes: [...guides(50, 80), plane(-30, 20, 80, 60, 0, "dash")],
    },
    { name: "old", shapes: [plane(-22, 27, 30, 6, 0, "soft")] },
    { name: "old", shapes: [plane(-18, 39, 52, 4, 0, "soft")] },
    { name: "old", shapes: [plane(-24, 49, 20, 4, 0, "soft")] },
    { name: "old", shapes: [plane(12, 54, 28, 16, 0, "soft")] },
    { name: "old", shapes: [plane(-14, 60, 16, 12, 0, "dim")] },
    {
      name: "link",
      shapes: [
        segment([50, 20, 0], [50, -2, z], "dash"),
        segment([-30, 80, 0], [-40, -2, z], "dash"),
        segment([50, -70, z], [50, -GUIDE_REACH, z], "dim"),
      ],
    },
    {
      name: "page",
      shapes: [
        plane(-40, -70, 90, 68, z, "card"),
        segment([-40, -57, z], [50, -57, z], "dim"),
        plane(-34, -66, 5, 5, z, "soft"),
        plane(-26, -66, 5, 5, z, "soft"),
      ],
    },
    mover([plane(-30, -48, 44, 8, z, "solid")], [-8, -44], [-7, 30]),
    mover([plane(-30, -35, 62, 5, z, "soft")], [1, -32], [8, 41]),
    mover([plane(-30, -26, 50, 5, z, "soft")], [-5, -23], [-14, 51]),
    mover([plane(12, -15, 28, 10, z, "dim")], [26, -10], [-6, 66]),
    mover(box(-30, -15, 30, 10, z, z + 6, "accent"), [-15, -10], [26, 62], 3),
    { name: "handle", shapes: [handle(-40, -70, z)] },
    { name: "handle", shapes: [handle(50, -70, z)] },
    { name: "handle", shapes: [handle(-40, -2, z)] },
    { name: "handle", shapes: [handle(50, -2, z)] },
  ];
};

/** Un composant est posé tour à tour sur trois écrans, qui s'allument. */
const frontend = (): IllustrationScene => {
  const { box, guides, handles, plane, segment, shift } = createProjection(
    176,
    118
  );
  const top = 5;
  const z = 32;
  const [phoneX, phoneY] = shift(45, 6);
  const [desktopX, desktopY] = shift(-62, 16);

  return [
    {
      name: "ground",
      shapes: [...guides(0, 24), segment([-98, -52, 0], [98, -52, 0], "dash")],
    },
    {
      name: "device",
      shapes: [
        ...box(-90, -45, 84, 62, 0, top),
        segment([-90, -33, top], [-6, -33, top], "dim"),
        plane(-82, -27, 40, 7, top, "solid"),
        plane(-82, -15, 30, 4, top, "soft"),
        plane(-82, -8, 34, 4, top, "soft"),
        plane(-36, -27, 24, 38, top, "soft"),
        plane(-82, 2, 22, 9, top, "dim"),
      ],
    },
    { name: "pop", shapes: box(-82, 2, 22, 9, top, top + 4, "accent") },
    {
      name: "device",
      shapes: [
        ...box(8, -28, 40, 54, 0, top),
        segment([8, -18, top], [48, -18, top], "dim"),
        plane(14, -12, 28, 6, top, "solid"),
        plane(14, -2, 22, 4, top, "soft"),
        plane(14, 5, 28, 8, top, "soft"),
        plane(14, 16, 18, 6, top, "dim"),
      ],
    },
    { name: "pop", shapes: box(14, 16, 18, 6, top, top + 4, "accent") },
    {
      name: "device",
      shapes: [
        ...box(62, -8, 22, 40, 0, top),
        segment([62, -1, top], [84, -1, top], "dim"),
        plane(65, 3, 16, 5, top, "solid"),
        plane(65, 11, 12, 3, top, "soft"),
        plane(65, 16, 16, 5, top, "soft"),
        plane(65, 24, 12, 4, top, "dim"),
      ],
    },
    { name: "pop", shapes: box(65, 24, 12, 4, top, top + 3, "accent") },
    {
      data: { dx: desktopX, dy: desktopY, px: phoneX, py: phoneY },
      name: "tile",
      shapes: [
        segment([28, -1, top], [28, -1, z], "dash"),
        segment([46, -62, z], [46, -GUIDE_REACH, z], "dim"),
        plane(10, -62, 36, 24, z, "card"),
        plane(16, -56, 6, 6, z, "accent"),
        plane(26, -56, 14, 4, z, "soft"),
        plane(16, -46, 24, 4, z, "soft"),
        ...handles(10, -62, 36, 24, z),
      ],
    },
  ];
};

/** La ligne du client sort du sol et dépasse les deux autres résultats. */
const seo = (): IllustrationScene => {
  const {
    box,
    groundClip,
    guides,
    handles,
    magnifier,
    plane,
    ring,
    segment,
    shift,
  } = createProjection(184, 134);
  const first = 40;
  const second = 22;
  const third = 8;
  const z = 74;
  const [scanX, scanY] = shift(0, -56);

  return [
    {
      name: "ground",
      shapes: [...guides(70, 56), plane(-70, -52, 140, 108, 0, "dash")],
    },
    {
      clip: groundClip(-58, -40, 116, 24),
      // Hauteur restante à gravir avant chaque dépassement.
      data: { low: first - 3, mid: first - 14, high: first - 30 },
      name: "rise",
      shapes: [
        ...box(-58, -40, 116, 24, 0, first),
        plane(-50, -33, 10, 10, first, "accent"),
        plane(-34, -33, 56, 5, first, "solid"),
        plane(-34, -24, 38, 4, first, "soft"),
      ],
    },
    {
      name: "slab",
      shapes: [
        ...box(-58, -10, 116, 24, 0, second),
        plane(-50, -3, 10, 10, second, "soft"),
        plane(-34, -3, 46, 5, second, "soft"),
        plane(-34, 6, 30, 4, second, "soft"),
      ],
    },
    {
      name: "slab",
      shapes: [
        ...box(-58, 20, 116, 24, 0, third),
        plane(-50, 27, 10, 10, third, "soft"),
        plane(-34, 27, 50, 5, third, "soft"),
        plane(-34, 36, 26, 4, third, "soft"),
      ],
    },
    { ghost: true, name: "burst", shapes: [ring(42, -28, 22, first, "pulse")] },
    {
      name: "marker",
      shapes: [
        segment([42, -28, first], [42, -28, z], "dash"),
        segment([52, -38, z], [52, -GUIDE_REACH, z], "dim"),
        plane(32, -38, 20, 20, z, "card"),
        plane(38, -32, 8, 8, z, "accent"),
        ...handles(32, -38, 20, 20, z),
      ],
    },
    {
      data: { x: scanX, y: scanY },
      name: "lens",
      shapes: magnifier([-78, 62, 30]),
    },
  ];
};

/** Une onde part de l'artisan, le quartier s'allume, une demande lui revient. */
const artisan = (): IllustrationScene => {
  const { box, disc, guides, handle, handles, plane, ring, segment, shift } =
    createProjection(178, 126);
  const z = 50;
  const [backX, backY] = shift(-36, 36);

  const house = (
    x: number,
    y: number,
    width: number,
    depth: number,
    height: number
  ): IllustrationPart[] => [
    { name: "house", shapes: box(x, y, width, depth, 0, height) },
    {
      ghost: true,
      name: "roof",
      shapes: [plane(x, y, width, depth, height, "accent")],
    },
  ];

  return [
    {
      name: "map",
      shapes: [
        ...guides(72, 52),
        plane(-72, -52, 144, 104, 0, "card"),
        segment([-10, -52, 0], [-10, 52, 0], "dim"),
        segment([-72, 8, 0], [72, 8, 0], "dim"),
        ...handles(-72, -52, 144, 104, 0),
      ],
    },
    { name: "zone", shapes: [ring(-10, 8, 40, 0, "zone")] },
    { ghost: true, name: "wave", shapes: [ring(-10, 8, 40, 0, "pulse")] },
    { ghost: true, name: "wave", shapes: [ring(-10, 8, 40, 0, "pulse")] },
    {
      ghost: true,
      name: "route",
      shapes: [segment([26, -28, 0], [-10, 8, 0], "zone")],
    },
    ...house(-64, -10, 20, 16, 10),
    ...house(26, -38, 26, 20, 14),
    ...house(-56, 24, 22, 18, 8),
    ...house(36, 26, 20, 16, 12),
    {
      data: { x: backX, y: backY },
      ghost: true,
      name: "spark",
      shapes: [handle(26, -28, 0, "spark")],
    },
    {
      name: "stem",
      shapes: [
        ring(-10, 8, 4, 0, "solid"),
        segment([-10, 8, 0], [-10, 8, 38], "line"),
      ],
    },
    {
      name: "tag",
      shapes: [
        segment([39, -28, 14], [39, -28, z], "dash"),
        segment([58, -40, z], [58, -GUIDE_REACH, z], "dim"),
        plane(24, -40, 34, 20, z, "card"),
        plane(29, -35, 6, 6, z, "accent"),
        plane(38, -35, 14, 4, z, "soft"),
        plane(29, -26, 22, 4, z, "soft"),
        ...handles(24, -40, 34, 20, z),
      ],
    },
    {
      name: "pin",
      shapes: [
        disc([-10, 8, 46], 10, "solid"),
        disc([-10, 8, 46], 3.5, "accent"),
      ],
    },
  ];
};

/** L'arborescence se monte, puis un signal va de l'accueil à chaque page clé. */
const professional = (): IllustrationScene => {
  const { box, guides, handle, handles, plane, segment, shift } =
    createProjection(172, 114);
  const top = 8;

  const tile = (x: number, highlighted: boolean) => [
    ...box(x, 8, 40, 30, 0, top, highlighted ? "accent" : "card"),
    plane(x + 6, 14, 6, 6, top, highlighted ? "solid" : "soft"),
    plane(x + 6, 24, 26, 4, top, highlighted ? "solid" : "soft"),
    plane(x + 6, 31, 18, 3, top, highlighted ? "solid" : "soft"),
  ];

  /** Trajet d'un signal : descente, bifurcation vers `x`, arrivée sur la page. */
  const signal = (x: number): IllustrationPart => {
    const [x1, y1] = shift(0, 22);
    const [x2, y2] = shift(x, 22);
    const [x3, y3] = shift(x, 42);
    return {
      data: { x1, x2, x3, y1, y2, y3 },
      ghost: true,
      name: "spark",
      shapes: [handle(0, -34, 0, "spark")],
    };
  };

  const page = (x: number, lit: boolean): IllustrationPart[] => [
    { name: "tile", shapes: tile(x, false) },
    { ghost: !lit, name: "glow", shapes: tile(x, true) },
  ];

  return [
    {
      name: "ground",
      shapes: [
        ...guides(78, 46),
        plane(-78, -70, 156, 116, 0, "dash"),
        ...handles(-78, -70, 156, 116, 0),
        segment([78, -70, 0], [78, -GUIDE_REACH, 0], "dim"),
      ],
    },
    { name: "link", shapes: [segment([0, -34, 0], [0, -12, 0], "line")] },
    { name: "link", shapes: [segment([-54, -12, 0], [54, -12, 0], "line")] },
    {
      name: "link",
      shapes: [
        segment([-54, -12, 0], [-54, 8, 0], "line"),
        segment([0, -12, 0], [0, 8, 0], "line"),
        segment([54, -12, 0], [54, 8, 0], "line"),
      ],
    },
    signal(-54),
    signal(0),
    signal(54),
    {
      name: "root",
      shapes: [
        ...box(-22, -62, 44, 28, 0, top),
        plane(-16, -56, 6, 6, top, "solid"),
        plane(-6, -56, 22, 4, top, "soft"),
        plane(-16, -46, 30, 4, top, "soft"),
      ],
    },
    ...page(-74, false),
    ...page(-20, false),
    ...page(34, true),
  ];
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
