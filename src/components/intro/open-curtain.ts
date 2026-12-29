import { gsap } from "@/components/animation/gsap";

/** Letters rise from the middle of the word. The word is drawn in several layers, which must move together. */
export const letterStagger = (each: number) => (i: number) => Math.abs((i % 9) - 4) * each;

/** Opens a <Curtain>: the page appears on the right of the red bands, which then carry the black away. */
export function openCurtain(root: HTMLElement, onOpen: () => unknown, onComplete: () => void) {
  const $ = (sel: string) => root.querySelectorAll<HTMLElement>(sel);
  return gsap
    .timeline({ paused: true, onComplete })
    .call(onOpen, undefined, 0.12)
    .to($("[data-intro-ui]"), { opacity: 0, duration: 0.22, ease: "power1.out" }, 0)
    .set($("[data-intro-edge]"), { opacity: 1 }, 0)
    .to($("[data-intro-word]"), { opacity: 0, duration: 0.12, ease: "none" }, 0.1)
    // The right half opens first, led by a thin edge…
    .to(root, { "--r": 116, duration: 0.85, ease: "power3.inOut" }, 0)
    .to($("[data-intro-edge]"), { xPercent: 70, duration: 0.85, ease: "power3.inOut" }, 0)
    // The black word clears before the headline settles underneath.
    .to($("[data-intro-after]"), { opacity: 0, duration: 0.22, ease: "none" }, 0.62)
    // …then the main bands carry the rest of the black away to the left.
    .to(root, { "--l": -18, duration: 0.95, ease: "power3.inOut" }, 0.4)
    .to($("[data-intro-bands]"), { xPercent: -85, duration: 0.95, ease: "power3.inOut" }, 0.4);
}
