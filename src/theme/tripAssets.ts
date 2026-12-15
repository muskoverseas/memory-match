import { ImageSourcePropType } from 'react-native';
import { RegionId } from '../game/countries';

// Artwork for the World Trip mode. Metro requires static, literal require()
// paths, so every file is listed explicitly rather than built from a string.

/** Flag of each country, keyed by its two-letter code. Public-domain images from Flagpedia. */
export const FLAG_IMAGES: Record<string, ImageSourcePropType> = {
  jp: require('../../assets/game/flags/jp.png'),
  in: require('../../assets/game/flags/in.png'),
  cn: require('../../assets/game/flags/cn.png'),
  kr: require('../../assets/game/flags/kr.png'),
  th: require('../../assets/game/flags/th.png'),
  id: require('../../assets/game/flags/id.png'),
  my: require('../../assets/game/flags/my.png'),
  sg: require('../../assets/game/flags/sg.png'),
  ae: require('../../assets/game/flags/ae.png'),
  sa: require('../../assets/game/flags/sa.png'),
  lk: require('../../assets/game/flags/lk.png'),
  np: require('../../assets/game/flags/np.png'),
  gb: require('../../assets/game/flags/gb.png'),
  fr: require('../../assets/game/flags/fr.png'),
  de: require('../../assets/game/flags/de.png'),
  es: require('../../assets/game/flags/es.png'),
  gr: require('../../assets/game/flags/gr.png'),
  se: require('../../assets/game/flags/se.png'),
  it: require('../../assets/game/flags/it.png'),
  pt: require('../../assets/game/flags/pt.png'),
  nl: require('../../assets/game/flags/nl.png'),
  ch: require('../../assets/game/flags/ch.png'),
  no: require('../../assets/game/flags/no.png'),
  tr: require('../../assets/game/flags/tr.png'),
  us: require('../../assets/game/flags/us.png'),
  ca: require('../../assets/game/flags/ca.png'),
  mx: require('../../assets/game/flags/mx.png'),
  br: require('../../assets/game/flags/br.png'),
  ar: require('../../assets/game/flags/ar.png'),
  cl: require('../../assets/game/flags/cl.png'),
  co: require('../../assets/game/flags/co.png'),
  pe: require('../../assets/game/flags/pe.png'),
  cu: require('../../assets/game/flags/cu.png'),
  jm: require('../../assets/game/flags/jm.png'),
  uy: require('../../assets/game/flags/uy.png'),
  cr: require('../../assets/game/flags/cr.png'),
  za: require('../../assets/game/flags/za.png'),
  ke: require('../../assets/game/flags/ke.png'),
  eg: require('../../assets/game/flags/eg.png'),
  ng: require('../../assets/game/flags/ng.png'),
  ma: require('../../assets/game/flags/ma.png'),
  tz: require('../../assets/game/flags/tz.png'),
  gh: require('../../assets/game/flags/gh.png'),
  et: require('../../assets/game/flags/et.png'),
  mg: require('../../assets/game/flags/mg.png'),
  sn: require('../../assets/game/flags/sn.png'),
  ug: require('../../assets/game/flags/ug.png'),
  bw: require('../../assets/game/flags/bw.png'),
  au: require('../../assets/game/flags/au.png'),
  pg: require('../../assets/game/flags/pg.png'),
  fj: require('../../assets/game/flags/fj.png'),
  vu: require('../../assets/game/flags/vu.png'),
  ki: require('../../assets/game/flags/ki.png'),
  pw: require('../../assets/game/flags/pw.png'),
  ws: require('../../assets/game/flags/ws.png'),
  sb: require('../../assets/game/flags/sb.png'),
  to: require('../../assets/game/flags/to.png'),
  fm: require('../../assets/game/flags/fm.png'),
  mh: require('../../assets/game/flags/mh.png'),
  nz: require('../../assets/game/flags/nz.png'),
};

/**
 * Width divided by height of each flag image. Flags keep their official
 * proportions (most are 1.5, some 2, Switzerland 1), so cards need this to
 * size a flag without stretching it. Regenerate if a flag file is replaced.
 */
export const FLAG_RATIOS: Record<string, number> = {
  jp: 1.499,
  in: 1.499,
  cn: 1.499,
  kr: 1.499,
  th: 1.499,
  id: 1.499,
  my: 2.0,
  sg: 1.499,
  ae: 2.0,
  sa: 1.499,
  lk: 2.0,
  np: 0.821,
  gb: 2.0,
  fr: 1.499,
  de: 1.667,
  es: 1.499,
  gr: 1.499,
  se: 1.6,
  it: 1.499,
  pt: 1.499,
  nl: 1.499,
  ch: 1.0,
  no: 1.376,
  tr: 1.499,
  us: 1.899,
  ca: 2.0,
  mx: 1.749,
  br: 1.429,
  ar: 1.6,
  cl: 1.499,
  co: 1.499,
  pe: 1.499,
  cu: 2.0,
  jm: 2.0,
  uy: 1.499,
  cr: 1.667,
  za: 1.499,
  ke: 1.499,
  eg: 1.499,
  ng: 2.0,
  ma: 1.499,
  tz: 1.499,
  gh: 1.499,
  et: 2.0,
  mg: 1.499,
  sn: 1.499,
  ug: 1.499,
  bw: 1.499,
  au: 2.0,
  pg: 1.333,
  fj: 2.0,
  vu: 1.667,
  ki: 2.0,
  pw: 1.6,
  ws: 2.0,
  sb: 2.0,
  to: 2.0,
  fm: 1.899,
  mh: 1.899,
  nz: 2.0,
};

/**
 * The small clay picture shown beside each country's fun fact. A country
 * without one still works: its fact card shows the text on its own.
 */
export const FACT_IMAGES: Partial<Record<string, ImageSourcePropType>> = {
  jp: require('../../assets/game/facts/fact-jp.png'),
  in: require('../../assets/game/facts/fact-in.png'),
  cn: require('../../assets/game/facts/fact-cn.png'),
  kr: require('../../assets/game/facts/fact-kr.png'),
  th: require('../../assets/game/facts/fact-th.png'),
  id: require('../../assets/game/facts/fact-id.png'),
  my: require('../../assets/game/facts/fact-my.png'),
  sg: require('../../assets/game/facts/fact-sg.png'),
  ae: require('../../assets/game/facts/fact-ae.png'),
  sa: require('../../assets/game/facts/fact-sa.png'),
  lk: require('../../assets/game/facts/fact-lk.png'),
  np: require('../../assets/game/facts/fact-np.png'),
  gb: require('../../assets/game/facts/fact-gb.png'),
  fr: require('../../assets/game/facts/fact-fr.png'),
  de: require('../../assets/game/facts/fact-de.png'),
  es: require('../../assets/game/facts/fact-es.png'),
  gr: require('../../assets/game/facts/fact-gr.png'),
  se: require('../../assets/game/facts/fact-se.png'),
  it: require('../../assets/game/facts/fact-it.png'),
  pt: require('../../assets/game/facts/fact-pt.png'),
  nl: require('../../assets/game/facts/fact-nl.png'),
  ch: require('../../assets/game/facts/fact-ch.png'),
  no: require('../../assets/game/facts/fact-no.png'),
  tr: require('../../assets/game/facts/fact-tr.png'),
  us: require('../../assets/game/facts/fact-us.png'),
  ca: require('../../assets/game/facts/fact-ca.png'),
  mx: require('../../assets/game/facts/fact-mx.png'),
  br: require('../../assets/game/facts/fact-br.png'),
  ar: require('../../assets/game/facts/fact-ar.png'),
  cl: require('../../assets/game/facts/fact-cl.png'),
  co: require('../../assets/game/facts/fact-co.png'),
  pe: require('../../assets/game/facts/fact-pe.png'),
  cu: require('../../assets/game/facts/fact-cu.png'),
  jm: require('../../assets/game/facts/fact-jm.png'),
  uy: require('../../assets/game/facts/fact-uy.png'),
  cr: require('../../assets/game/facts/fact-cr.png'),
  za: require('../../assets/game/facts/fact-za.png'),
  ke: require('../../assets/game/facts/fact-ke.png'),
  eg: require('../../assets/game/facts/fact-eg.png'),
  ng: require('../../assets/game/facts/fact-ng.png'),
  ma: require('../../assets/game/facts/fact-ma.png'),
  tz: require('../../assets/game/facts/fact-tz.png'),
  gh: require('../../assets/game/facts/fact-gh.png'),
  et: require('../../assets/game/facts/fact-et.png'),
  mg: require('../../assets/game/facts/fact-mg.png'),
  sn: require('../../assets/game/facts/fact-sn.png'),
  ug: require('../../assets/game/facts/fact-ug.png'),
  bw: require('../../assets/game/facts/fact-bw.png'),
  au: require('../../assets/game/facts/fact-au.png'),
  pg: require('../../assets/game/facts/fact-pg.png'),
  fj: require('../../assets/game/facts/fact-fj.png'),
  vu: require('../../assets/game/facts/fact-vu.png'),
  ki: require('../../assets/game/facts/fact-ki.png'),
  pw: require('../../assets/game/facts/fact-pw.png'),
  ws: require('../../assets/game/facts/fact-ws.png'),
  sb: require('../../assets/game/facts/fact-sb.png'),
  to: require('../../assets/game/facts/fact-to.png'),
  fm: require('../../assets/game/facts/fact-fm.png'),
  mh: require('../../assets/game/facts/fact-mh.png'),
  nz: require('../../assets/game/facts/fact-nz.png'),
};

export const MAP_TILES = {
  asia: require('../../assets/game/map/asia.png') as ImageSourcePropType,
  europe: require('../../assets/game/map/europe.png') as ImageSourcePropType,
  americas: require('../../assets/game/map/americas.png') as ImageSourcePropType,
  africa: require('../../assets/game/map/africa.png') as ImageSourcePropType,
  oceania: require('../../assets/game/map/oceania.png') as ImageSourcePropType,
};

/** Drained-of-colour tiles shown for regions the player has not reached yet. */
export const MAP_TILES_PALE = {
  asia: require('../../assets/game/map/asia-pale.png') as ImageSourcePropType,
  europe: require('../../assets/game/map/europe-pale.png') as ImageSourcePropType,
  americas: require('../../assets/game/map/americas-pale.png') as ImageSourcePropType,
  africa: require('../../assets/game/map/africa-pale.png') as ImageSourcePropType,
  oceania: require('../../assets/game/map/oceania-pale.png') as ImageSourcePropType,
  /** The strip above the last region. It is drawn faded, so the full-colour picture is fine. */
  comingSoon: require('../../assets/game/map/antarctica.png') as ImageSourcePropType,
};

export const STAGE_BUTTONS = {
  locked: require('../../assets/game/map/stage-locked.png') as ImageSourcePropType,
  current: require('../../assets/game/map/stage-current.png') as ImageSourcePropType,
  cleared: require('../../assets/game/map/stage-cleared.png') as ImageSourcePropType,
  finale: require('../../assets/game/map/stage-finale.png') as ImageSourcePropType,
  soon: require('../../assets/game/map/stage-soon.png') as ImageSourcePropType,
};

export const PATH_STONES = {
  travelled: require('../../assets/game/map/path-stone-purple.png') as ImageSourcePropType,
  ahead: require('../../assets/game/map/path-stone-light.png') as ImageSourcePropType,
};

/** A region without a landmark picture still works: the map shows none for it. */
export const LANDMARKS: Partial<Record<RegionId, ImageSourcePropType>> = {
  asia: require('../../assets/game/map/landmark-asia.png') as ImageSourcePropType,
  europe: require('../../assets/game/map/landmark-europe.png') as ImageSourcePropType,
  americas: require('../../assets/game/map/landmark-americas.png') as ImageSourcePropType,
  africa: require('../../assets/game/map/landmark-africa.png') as ImageSourcePropType,
  oceania: require('../../assets/game/map/landmark-oceania.png') as ImageSourcePropType,
};

export const LANDMARKS_LOCKED: Partial<Record<RegionId, ImageSourcePropType>> = {
  asia: require('../../assets/game/map/landmark-asia-locked.png') as ImageSourcePropType,
  europe: require('../../assets/game/map/landmark-europe-locked.png') as ImageSourcePropType,
  americas: require('../../assets/game/map/landmark-americas-locked.png') as ImageSourcePropType,
  africa: require('../../assets/game/map/landmark-africa-locked.png') as ImageSourcePropType,
  oceania: require('../../assets/game/map/landmark-oceania-locked.png') as ImageSourcePropType,
};

export const REGION_BADGES = {
  asia: require('../../assets/game/passport/badge-asia.png') as ImageSourcePropType,
  europe: require('../../assets/game/passport/badge-europe.png') as ImageSourcePropType,
  americas: require('../../assets/game/passport/badge-americas.png') as ImageSourcePropType,
  africa: require('../../assets/game/passport/badge-africa.png') as ImageSourcePropType,
  oceania: require('../../assets/game/passport/badge-oceania.png') as ImageSourcePropType,
};

/**
 * Card backs, one design per region so each part of the trip feels different.
 * back-plane.png is no longer used: a paper plane on a blue tile looked like the Telegram logo.
 */
export const CARD_BACKS = {
  asia: require('../../assets/game/cards/back-stars.png') as ImageSourcePropType,
  europe: require('../../assets/game/cards/back-globe.png') as ImageSourcePropType,
  americas: require('../../assets/game/cards/back-mountains.png') as ImageSourcePropType,
  africa: require('../../assets/game/cards/back-compass.png') as ImageSourcePropType,
  oceania: require('../../assets/game/cards/back-waves.png') as ImageSourcePropType,
};

/** Passport stamp outlines. Countries cycle through these so neighbours look different. */
export const STAMP_SHAPES: ImageSourcePropType[] = [
  require('../../assets/game/passport/stamp-circle.png'),
  require('../../assets/game/passport/stamp-square.png'),
  require('../../assets/game/passport/stamp-hexagon.png'),
  require('../../assets/game/passport/stamp-oval.png'),
  require('../../assets/game/passport/stamp-shield.png'),
  require('../../assets/game/passport/stamp-scallop.png'),
];

export const STAR_IMAGES = {
  filled: require('../../assets/game/ui/star-filled.png') as ImageSourcePropType,
  empty: require('../../assets/game/ui/star-empty.png') as ImageSourcePropType,
};

export const STAGE_ICONS = {
  classic: require('../../assets/game/ui/icon-cards.png') as ImageSourcePropType,
  peek: require('../../assets/game/ui/icon-eye.png') as ImageSourcePropType,
  names: require('../../assets/game/ui/icon-name.png') as ImageSourcePropType,
  timed: require('../../assets/game/ui/icon-timer.png') as ImageSourcePropType,
  moves: require('../../assets/game/ui/icon-steps.png') as ImageSourcePropType,
};

export const TRIP_MASCOTS = {
  wave: require('../../assets/game/mascots/brain-wave.png') as ImageSourcePropType,
  jump: require('../../assets/game/mascots/brain-jump.png') as ImageSourcePropType,
  think: require('../../assets/game/mascots/brain-think.png') as ImageSourcePropType,
  passport: require('../../assets/game/mascots/brain-passport.png') as ImageSourcePropType,
};

export const WELCOME_IMAGE = require('../../assets/game/ui/welcome.png') as ImageSourcePropType;
