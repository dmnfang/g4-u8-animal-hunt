// Phosphor icons (fill weight), inlined as SVG strings via Vite's ?raw import.
import gear from '@phosphor-icons/core/assets/fill/gear-fill.svg?raw';
import fullscreen from '@phosphor-icons/core/assets/fill/corners-out-fill.svg?raw';
import question from '@phosphor-icons/core/assets/fill/question-fill.svg?raw';
import restart from '@phosphor-icons/core/assets/fill/arrow-counter-clockwise-fill.svg?raw';
import arrow from '@phosphor-icons/core/assets/fill/arrow-fat-up-fill.svg?raw';
import blocks from '@phosphor-icons/core/assets/fill/caret-double-up-fill.svg?raw';
import left from '@phosphor-icons/core/assets/fill/arrow-bend-up-left-fill.svg?raw';
import right from '@phosphor-icons/core/assets/fill/arrow-bend-up-right-fill.svg?raw';
import home from '@phosphor-icons/core/assets/fill/arrow-u-up-left-fill.svg?raw';
import check from '@phosphor-icons/core/assets/bold/check-bold.svg?raw';
import checkCircle from '@phosphor-icons/core/assets/fill/check-circle-fill.svg?raw';
import nothing from '@phosphor-icons/core/assets/fill/x-circle-fill.svg?raw';
import play from '@phosphor-icons/core/assets/fill/play-fill.svg?raw';

export const I = { gear, fullscreen, question, restart, arrow, blocks, left, right, home, check, checkCircle, nothing, play };

/** Wrap an icon in a sized span (size in px). */
export const ico = (svg, size = 24) => `<span class="ico" style="--s:${size}px">${svg}</span>`;
