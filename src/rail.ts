import type { Story } from './types';
import { lifeRatio } from './time';

const SVG_NS = 'http://www.w3.org/2000/svg';

const AMBER = { r: 217, g: 164, b: 65 };
const GREIGE = { r: 110, g: 100, b: 87 };

export interface RailCallbacks {
  onAdd(): void;
  onOpenStory(index: number): void;
}

interface RingRef {
  arc: SVGCircleElement;
  createdAt: number;
  viewed: boolean;
}

let ringRefs: RingRef[] = [];

export function renderRail(
  container: HTMLElement,
  stories: Story[],
  callbacks: RailCallbacks,
): void {
  ringRefs = [];
  container.replaceChildren();

  if (stories.length === 0) {
    container.append(buildEmptyState(callbacks));
    return;
  }

  const list = document.createElement('div');
  list.className = 'rail__list';
  list.setAttribute('role', 'list');

  stories.forEach((story, index) => {
    list.append(buildStoryItem(story, index, callbacks));
  });

  const add = document.createElement('button');
  add.className = 'rail__add';
  add.type = 'button';
  add.setAttribute('aria-label', 'Add a story');
  add.append(plusIcon());
  add.addEventListener('click', callbacks.onAdd);
  list.append(add);

  container.append(list);
}

export function updateRings(now: number): void {
  for (const ref of ringRefs) {
    if (ref.viewed) continue;
    const ratio = lifeRatio(ref.createdAt, now);
    ref.arc.style.stroke = mixRingColor(ratio);
    ref.arc.style.strokeDashoffset = String(100 * (1 - ratio));
  }
}

function buildStoryItem(story: Story, index: number, cb: RailCallbacks): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'rail__item';
  item.setAttribute('role', 'listitem');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rail__thumb';
  if (story.viewed) button.classList.add('is-viewed');
  button.setAttribute('aria-label', `Open story ${index + 1}`);
  button.addEventListener('click', () => cb.onOpenStory(index));

  const ring = createRingSvg();
  const media = document.createElement('span');
  media.className = 'rail__media';
  const img = document.createElement('img');
  img.src = story.dataUrl;
  img.alt = '';
  img.loading = 'lazy';
  media.append(img);

  button.append(ring.svg, media);
  item.append(button);

  ringRefs.push({ arc: ring.arc, createdAt: story.createdAt, viewed: story.viewed });
  return item;
}

function buildEmptyState(cb: RailCallbacks): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'empty-state';

  const add = document.createElement('button');
  add.className = 'rail__add rail__add--empty';
  add.type = 'button';
  add.setAttribute('aria-label', 'Add a story');
  add.append(plusIcon());
  add.addEventListener('click', cb.onAdd);
  wrapper.append(add);

  const copy = document.createElement('div');
  copy.className = 'empty-state__copy';

  const title = document.createElement('p');
  title.className = 'empty-state__title';
  title.textContent = 'No stories yet';

  const sub = document.createElement('p');
  sub.className = 'empty-state__sub';
  sub.textContent = 'Your photos live here for 24 hours, then fade. Add the first one.';

  const cta = document.createElement('button');
  cta.className = 'btn';
  cta.type = 'button';
  cta.textContent = 'Add story';
  cta.addEventListener('click', cb.onAdd);

  copy.append(title, sub, cta);
  wrapper.append(copy);
  return wrapper;
}

function createRingSvg(): { svg: SVGSVGElement; arc: SVGCircleElement } {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.classList.add('rail__ring');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('aria-hidden', 'true');

  const track = document.createElementNS(SVG_NS, 'circle');
  track.classList.add('rail__ring-track');
  track.setAttribute('cx', '60');
  track.setAttribute('cy', '60');
  track.setAttribute('r', '54');
  track.setAttribute('pathLength', '100');

  const arc = document.createElementNS(SVG_NS, 'circle');
  arc.classList.add('rail__ring-arc');
  arc.setAttribute('cx', '60');
  arc.setAttribute('cy', '60');
  arc.setAttribute('r', '54');
  arc.setAttribute('pathLength', '100');
  arc.setAttribute('stroke-dasharray', '100');
  arc.setAttribute('stroke-dashoffset', '0');

  svg.append(track, arc);
  return { svg, arc };
}

function plusIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.classList.add('rail__plus');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M12 5v14M5 12h14');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'round');
  svg.append(path);
  return svg;
}

function mixRingColor(ratio: number): string {
  const t = 1 - ratio;
  const r = Math.round(AMBER.r + (GREIGE.r - AMBER.r) * t);
  const g = Math.round(AMBER.g + (GREIGE.g - AMBER.g) * t);
  const b = Math.round(AMBER.b + (GREIGE.b - AMBER.b) * t);
  return `rgb(${r}, ${g}, ${b})`;
}