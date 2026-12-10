/**
 * Met en marche les illustrations des cartes bento services avec Motion.
 *
 * - La séquence d'une illustration n'est créée qu'à sa première apparition.
 * - Elle est mise en pause dès que l'illustration sort de l'écran.
 * - Elle accélère au survol ou au focus de sa carte.
 * - Avec `prefers-reduced-motion`, rien n'est lancé : l'image reste fixe.
 */
import { animate, inView } from "motion";

import type { ServiceBentoVisual } from "@/data/serviceBento";

import { bentoScenes } from "./scenes";

const HOVER_SPEED = 1.8;

type Playback = ReturnType<typeof animate>;

let cleanups: (() => void)[] = [];

const startIllustration = (illustration: SVGSVGElement) => {
  const visual = illustration.dataset.bentoIllustration as ServiceBentoVisual;
  const scene = bentoScenes[visual];
  if (!scene) return;

  const card = illustration.closest<HTMLElement>("[data-bento-card]");
  let playback: Playback | undefined;

  const setSpeed = (speed: number) => {
    if (playback) playback.speed = speed;
  };
  const speedUp = () => setSpeed(HOVER_SPEED);
  const slowDown = () => setSpeed(1);

  const stopWatching = inView(
    illustration,
    () => {
      if (playback) playback.play();
      else playback = animate(scene(illustration), { repeat: Infinity });
      return () => playback?.pause();
    },
    { margin: "48px 0px" }
  );

  card?.addEventListener("pointerenter", speedUp);
  card?.addEventListener("pointerleave", slowDown);
  card?.addEventListener("focus", speedUp);
  card?.addEventListener("blur", slowDown);

  cleanups.push(() => {
    stopWatching();
    playback?.stop();
    card?.removeEventListener("pointerenter", speedUp);
    card?.removeEventListener("pointerleave", slowDown);
    card?.removeEventListener("focus", speedUp);
    card?.removeEventListener("blur", slowDown);
  });
};

export const cleanupServicesBentoAnimations = () => {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
};

export const initServicesBentoAnimations = () => {
  cleanupServicesBentoAnimations();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document
    .querySelectorAll<SVGSVGElement>("svg[data-bento-illustration]")
    .forEach(startIllustration);
};
