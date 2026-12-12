/**
 * Chorégraphies Motion des illustrations des cartes bento services.
 *
 * Chaque scène est une séquence qui tourne en boucle : elle part de l'image
 * fixe dessinée par `BentoIllustration.astro`, raconte sa petite histoire et
 * revient à cette image, pour que la boucle se referme sans saut.
 * Les pièces sont repérées par `data-part`, leurs déplacements par `data-*`
 * (calculés dans `src/components/bento/illustrations.ts`).
 */
import { stagger, type AnimationSequence } from "motion";

import type { ServiceBentoVisual } from "@/data/serviceBento";

type Segment = AnimationSequence[number];

const OUT = [0.16, 1, 0.3, 1] as const;
const POP = [0.34, 1.56, 0.64, 1] as const;
const IN_OUT = [0.65, 0, 0.35, 1] as const;

const all = (root: Element, name: string) =>
  Array.from(root.querySelectorAll<SVGGElement>(`[data-part="${name}"]`));

const one = (root: Element, name: string) => all(root, name)[0];

const offset = (part: SVGGElement, key: string) =>
  Number(part.dataset[key] ?? 0);

/** Garde la dernière image un instant avant de reboucler. */
const hold = (part: Element, until: number): Segment => [
  part,
  { opacity: [1, 1] },
  { at: until - 0.1, duration: 0.1 },
];

/** La page se monte, le visiteur clique sur le bouton, la demande part. */
const vitrine = (root: Element): AnimationSequence => {
  const page = one(root, "page");
  const legs = one(root, "legs");
  const blocks = all(root, "block");
  const handles = all(root, "handle");
  const cta = one(root, "cta");
  const cursor = one(root, "cursor");
  const ripple = one(root, "ripple");
  const message = one(root, "message");
  const down = offset(page, "y");

  return [
    [
      cursor,
      { opacity: [1, 0], x: [0, 30], y: [0, 24] },
      { at: 0, duration: 0.4, ease: IN_OUT },
    ],
    [cta, { opacity: [1, 0], scale: [1, 0.4] }, { at: 0.05, duration: 0.3 }],
    [
      blocks,
      { opacity: [1, 0], y: [0, -8] },
      { at: 0.1, duration: 0.3, delay: stagger(0.04, { from: "last" }) },
    ],
    [handles, { opacity: [1, 0], scale: [1, 0] }, { at: 0.3, duration: 0.25 }],
    [legs, { opacity: [1, 0] }, { at: 0.4, duration: 0.3 }],
    [page, { y: [0, down] }, { at: 0.45, duration: 0.55, ease: IN_OUT }],

    [page, { y: [down, 0] }, { at: 1.2, duration: 0.8, ease: POP }],
    [legs, { opacity: [0, 1] }, { at: 1.5, duration: 0.4 }],
    [
      handles,
      { opacity: [0, 1], scale: [0, 1] },
      { at: 1.7, duration: 0.35, ease: POP, delay: stagger(0.06) },
    ],
    [
      blocks,
      { opacity: [0, 1], y: [-16, 0] },
      { at: 1.9, duration: 0.5, ease: OUT, delay: stagger(0.1) },
    ],
    [
      cta,
      { opacity: [0, 1], scale: [0.4, 1] },
      { at: 2.8, duration: 0.5, ease: POP },
    ],

    [
      cursor,
      { opacity: [0, 1], x: [30, 0], y: [24, 0] },
      { at: 3.3, duration: 0.8, ease: OUT },
    ],
    [cursor, { scale: [1, 0.8, 1] }, { at: 4.2, duration: 0.3 }],
    [cta, { y: [0, 3, 0] }, { at: 4.25, duration: 0.3 }],
    [
      ripple,
      { opacity: [0, 0.9, 0], scale: [0.3, 1.7] },
      { at: 4.3, duration: 0.9, ease: OUT },
    ],

    [
      message,
      { opacity: [0, 1], scale: [0.5, 1], y: [12, 0] },
      { at: 4.5, duration: 0.45, ease: POP },
    ],
    [
      message,
      { x: [0, offset(message, "x")], y: [0, offset(message, "y")] },
      { at: 5.1, duration: 1.2, ease: [0.5, 0, 0.9, 0.6] },
    ],
    [message, { opacity: [1, 0] }, { at: 5.9, duration: 0.4 }],
    hold(page, 7.6),
  ];
};

/** Les blocs de l'ancien site quittent le sol et se rangent sur la nouvelle page. */
const refonte = (root: Element): AnimationSequence => {
  const page = one(root, "page");
  const link = one(root, "link");
  const handles = all(root, "handle");
  const movers = all(root, "mover");
  const olds = all(root, "old");
  const sequence: AnimationSequence = [
    [
      movers,
      { opacity: [1, 0], y: [0, -8] },
      { at: 0, duration: 0.3, delay: stagger(0.04) },
    ],
    [handles, { opacity: [1, 0], scale: [1, 0] }, { at: 0.2, duration: 0.25 }],
    [link, { opacity: [1, 0] }, { at: 0.2, duration: 0.3 }],
    [page, { opacity: [1, 0], y: [0, -14] }, { at: 0.3, duration: 0.4 }],
    [olds, { y: [0, -3, 0] }, { at: 0.8, duration: 0.5, delay: stagger(0.07) }],

    [
      page,
      { opacity: [0, 1], y: [-22, 0] },
      { at: 1.3, duration: 0.7, ease: POP },
    ],
    [link, { opacity: [0, 1] }, { at: 1.7, duration: 0.4 }],
    [
      handles,
      { opacity: [0, 1], scale: [0, 1] },
      { at: 1.8, duration: 0.35, ease: POP, delay: stagger(0.06) },
    ],
  ];

  movers.forEach((mover, index) => {
    const at = 2.3 + index * 0.5;
    const dx = offset(mover, "x");
    const dy = offset(mover, "y");
    const old = olds[index];
    sequence.push(
      [mover, { opacity: [0, 1] }, { at, duration: 0.15 }],
      [
        mover,
        { x: [dx, dx * 0.55, 0], y: [dy, dy * 0.45 - 26, 0] },
        { at: at + 0.05, duration: 0.85, ease: IN_OUT },
      ]
    );
    if (old) {
      sequence.push([old, { opacity: [1, 0.25] }, { at, duration: 0.3 }]);
    }
  });

  const last = movers.at(-1);
  if (last) {
    sequence.push([
      last,
      { scale: [1, 1.25, 1] },
      { at: 5.25, duration: 0.45 },
    ]);
  }
  sequence.push(
    [
      handles,
      { scale: [1, 1.5, 1] },
      { at: 5.4, duration: 0.4, delay: stagger(0.05) },
    ],
    [olds, { opacity: [0.25, 1] }, { at: 6.9, duration: 0.5 }],
    hold(page, 7.6)
  );
  return sequence;
};

/** Un composant est posé tour à tour sur trois écrans, qui s'allument. */
const frontend = (root: Element): AnimationSequence => {
  const tile = one(root, "tile");
  const devices = all(root, "device");
  const pops = all(root, "pop");
  // Ordre des écrans dans le dessin : ordinateur, tablette, téléphone.
  const stops: [x: number, y: number][] = [
    [offset(tile, "dx"), offset(tile, "dy")],
    [0, 0],
    [offset(tile, "px"), offset(tile, "py")],
  ];
  const sequence: AnimationSequence = [
    [
      pops,
      { opacity: [1, 0], scale: [1, 0] },
      { at: 0, duration: 0.3, delay: stagger(0.06) },
    ],
  ];

  let from: [x: number, y: number] = [0, 0];
  stops.forEach(([x, y], index) => {
    const at = 0.6 + index * 1.6;
    sequence.push(
      [
        tile,
        { x: [from[0], x], y: [from[1], y] },
        { at, duration: 0.8, ease: IN_OUT },
      ],
      [tile, { y: [y, y + 7, y] }, { at: at + 0.85, duration: 0.4 }],
      [devices[index], { y: [0, 2.5, 0] }, { at: at + 1, duration: 0.35 }],
      [
        pops[index],
        { opacity: [0, 1], scale: [0, 1] },
        { at: at + 1.05, duration: 0.45, ease: POP },
      ]
    );
    from = [x, y];
  });

  sequence.push(
    [
      tile,
      { x: [from[0], 0], y: [from[1], 0] },
      { at: 5.5, duration: 0.8, ease: IN_OUT },
    ],
    [
      pops,
      { scale: [1, 1.3, 1] },
      { at: 6.4, duration: 0.45, delay: stagger(0.1) },
    ],
    hold(tile, 7.8)
  );
  return sequence;
};

/** La ligne du client sort du sol et dépasse les deux autres résultats. */
const seo = (root: Element): AnimationSequence => {
  const rise = one(root, "rise");
  const marker = one(root, "marker");
  const lens = one(root, "lens");
  const burst = one(root, "burst");
  const [second, third] = all(root, "slab");
  const steps = [
    offset(rise, "low"),
    offset(rise, "mid"),
    offset(rise, "high"),
    0,
  ];
  const climbers = [rise, marker];

  const sequence: AnimationSequence = [
    [climbers, { y: [0, steps[0]] }, { at: 0, duration: 0.7, ease: IN_OUT }],
    [
      lens,
      { x: [0, offset(lens, "x"), 0], y: [0, offset(lens, "y"), 0] },
      { at: 0.8, duration: 1.8, ease: IN_OUT },
    ],
  ];

  [third, second].forEach((passed, index) => {
    const at = 2.7 + index * 0.9;
    sequence.push(
      [
        climbers,
        { y: [steps[index], steps[index + 1]] },
        { at, duration: 0.55, ease: POP },
      ],
      [
        passed,
        { y: [0, 3, 0], opacity: [1, 0.55] },
        { at: at + 0.2, duration: 0.4 },
      ]
    );
  });

  sequence.push(
    [climbers, { y: [steps[2], 0] }, { at: 4.5, duration: 0.6, ease: POP }],
    [
      burst,
      { opacity: [0, 0.9, 0], scale: [0.3, 1.6] },
      { at: 4.9, duration: 0.9, ease: OUT },
    ],
    [marker, { scale: [1, 1.2, 1] }, { at: 4.9, duration: 0.45 }],
    [[second, third], { opacity: [0.55, 1] }, { at: 6.9, duration: 0.5 }],
    hold(rise, 7.8)
  );
  return sequence;
};

/** Une onde part de l'artisan, le quartier s'allume, une demande lui revient. */
const artisan = (root: Element): AnimationSequence => {
  const pin = one(root, "pin");
  const zone = one(root, "zone");
  const waves = all(root, "wave");
  const houses = all(root, "house");
  const roofs = all(root, "roof");
  const tag = one(root, "tag");
  const route = one(root, "route");
  const spark = one(root, "spark");
  // La maison qui envoie la demande : celle sous l'étiquette.
  const client = 1;

  const sequence: AnimationSequence = [
    [
      tag,
      { opacity: [1, 0], scale: [1, 0.6], y: [0, 8] },
      { at: 0, duration: 0.3 },
    ],
    [zone, { opacity: [1, 0.2] }, { at: 0.1, duration: 0.3 }],
    [pin, { y: [0, -9, 0] }, { at: 0.5, duration: 0.5 }],
  ];

  waves.forEach((wave, index) => {
    sequence.push([
      wave,
      { opacity: [0.9, 0], scale: [0.1, 1.9] },
      { at: 0.8 + index * 0.5, duration: 1.7, ease: OUT },
    ]);
  });

  houses.forEach((house, index) => {
    const at = 1.1 + index * 0.16;
    const roof = roofs[index];
    sequence.push(
      [[house, roof], { y: [0, -5, 0] }, { at, duration: 0.45 }],
      [
        roof,
        { opacity: index === client ? [0, 1] : [0, 0.9, 0] },
        { at, duration: index === client ? 0.3 : 0.9 },
      ]
    );
  });

  sequence.push(
    [
      tag,
      { opacity: [0, 1], scale: [0.6, 1], y: [8, 0] },
      { at: 2.3, duration: 0.5, ease: POP },
    ],
    [route, { opacity: [0, 1] }, { at: 2.8, duration: 0.3 }],
    [
      spark,
      { opacity: [0, 1], scale: [0, 1] },
      { at: 2.9, duration: 0.25, ease: POP },
    ],
    [
      spark,
      { x: [0, offset(spark, "x")], y: [0, offset(spark, "y")] },
      { at: 3.2, duration: 1, ease: IN_OUT },
    ],
    [spark, { opacity: [1, 0] }, { at: 4.15, duration: 0.2 }],
    [pin, { scale: [1, 1.3, 1] }, { at: 4.15, duration: 0.5, ease: OUT }],
    [
      zone,
      { opacity: [0.2, 1], scale: [0.85, 1] },
      { at: 4.2, duration: 0.6, ease: POP },
    ],
    [[route, roofs[client]], { opacity: [1, 0] }, { at: 6.9, duration: 0.5 }],
    hold(pin, 7.6)
  );
  return sequence;
};

/** L'arborescence se monte, puis un signal va de l'accueil à chaque page clé. */
const professional = (root: Element): AnimationSequence => {
  const rootTile = one(root, "root");
  const links = all(root, "link");
  const tiles = all(root, "tile");
  const glows = all(root, "glow");
  const sparks = all(root, "spark");
  const kept = glows.length - 1;

  const sequence: AnimationSequence = [
    [glows[kept], { opacity: [1, 0] }, { at: 0, duration: 0.3 }],
    [
      tiles,
      { opacity: [1, 0], y: [0, -10] },
      { at: 0.15, duration: 0.3, delay: stagger(0.06, { from: "last" }) },
    ],
    [links, { opacity: [1, 0] }, { at: 0.3, duration: 0.3 }],
    [rootTile, { opacity: [1, 0], y: [0, -10] }, { at: 0.45, duration: 0.3 }],

    [
      rootTile,
      { opacity: [0, 1], y: [-18, 0] },
      { at: 1.1, duration: 0.55, ease: POP },
    ],
    [
      links,
      { opacity: [0, 1] },
      { at: 1.5, duration: 0.3, delay: stagger(0.16) },
    ],
    [
      tiles,
      { opacity: [0, 1], y: [-18, 0] },
      { at: 2, duration: 0.55, ease: POP, delay: stagger(0.13) },
    ],
  ];

  sparks.forEach((spark, index) => {
    const at = 3 + index * 1.05;
    const x = [
      0,
      offset(spark, "x1"),
      offset(spark, "x2"),
      offset(spark, "x3"),
    ];
    const y = [
      0,
      offset(spark, "y1"),
      offset(spark, "y2"),
      offset(spark, "y3"),
    ];
    const pair = [tiles[index], glows[index]];
    sequence.push(
      [spark, { opacity: [0, 1], scale: [0, 1] }, { at, duration: 0.15 }],
      [spark, { x, y }, { at: at + 0.05, duration: 0.75, ease: "linear" }],
      [spark, { opacity: [1, 0] }, { at: at + 0.8, duration: 0.15 }],
      [pair, { y: [0, -6, 0] }, { at: at + 0.8, duration: 0.45, ease: OUT }],
      [
        glows[index],
        { opacity: index === kept ? [0, 1] : [0, 1, 1, 0] },
        { at: at + 0.8, duration: index === kept ? 0.25 : 1.1 },
      ]
    );
  });

  sequence.push(hold(rootTile, 8));
  return sequence;
};

export const bentoScenes: Record<
  ServiceBentoVisual,
  (root: Element) => AnimationSequence
> = { artisan, frontend, professional, refonte, seo, vitrine };
