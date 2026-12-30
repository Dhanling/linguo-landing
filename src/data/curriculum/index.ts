import type { LanguageCurriculum } from "./types";
import english from "./data/english";
import businessEnglish from "./data/business-english"; // [silabus-business-english-v1]
import asl from "./data/asl"; // [isyarat-3d-v1]
import bisindo from "./data/bisindo"; // [isyarat-bisindo-v1]
import sibi from "./data/sibi"; // [isyarat-sibi-v1]
import japanese from "./data/japanese";
import greek from "./data/greek";
import spanish from "./data/spanish";
import french from "./data/french";
import german from "./data/german";
import danish from "./data/danish"; // __PATCH_DANISH_REGISTRY__
import ielts from "./data/ielts";
import toeflItp from "./data/toefl-itp";
import persian from "./data/persian";
import arabic from "./data/arabic";
// [silabus-dialek-arab-v1]
import arabicEgyptian from "./data/arabic-egyptian";
import arabicLevantine from "./data/arabic-levantine";
import arabicGulf from "./data/arabic-gulf";
import arabicMoroccan from "./data/arabic-moroccan";
import arabicHijazi from "./data/arabic-hijazi";
import hebrew from "./data/hebrew";
import vietnamese from "./data/vietnamese";
import thai from "./data/thai";
import filipino from "./data/filipino";
import russian from "./data/russian";
import polish from "./data/polish";
import czech from "./data/czech";
import javanese from "./data/javanese";
import sundanese from "./data/sundanese";
import bipa from "./data/bipa";
import korean from "./data/korean"; // __PATCH_KOREAN_BUNDLE__
import mandarin from "./data/mandarin"; // __PATCH_MANDARIN_BUNDLE__
import portuguesePt from "./data/portuguese-pt"; // __PATCH_PORTUGUESE_PT_BUNDLE__
import portugueseBr from "./data/portuguese-br"; // __PATCH_PORTUGUESE_BR_BUNDLE__
import italian from "./data/italian"; // __PATCH_ITALIAN_BUNDLE__
import icelandic from "./data/icelandic"; // __PATCH_ICELANDIC_BUNDLE__
import irish from "./data/irish"; // linguo-patch:silabus-irish-v1
import bosnian from "./data/bosnian"; // linguo-patch:silabus-bosnian-v1
import finnish from "./data/finnish"; // __PATCH_FINNISH_BUNDLE__
import swedish from "./data/swedish"; // __PATCH_SWEDISH_BUNDLE__
import norwegian from "./data/norwegian";
import georgian from './data/georgian';
import dutch from './data/dutch';
import turkish from './data/turkish';
import hungarian from './data/hungarian';
import romanian from './data/romanian';
import bulgarian from './data/bulgarian';
import khmer from './data/khmer';
import lao from './data/lao';
import kazakh from './data/kazakh'; // [silabus-kazakh-landing-v1]
import burmese from './data/burmese';
import cantonese from './data/cantonese';
import hindi from './data/hindi';
import urdu from './data/urdu';
import ukrainian from './data/ukrainian';
import balinese from './data/balinese';
import batak from './data/batak';
import batakMandailing from './data/batak-mandailing'; // [mandailing-a1-v1]
import bugis from './data/bugis';
import madurese from './data/madurese'; // __PATCH_NORWEGIAN_BUNDLE__
import malay from './data/malay';
import betawi from './data/betawi';
import swahili from './data/swahili';
import bengali from './data/bengali';

const registry: Record<string, LanguageCurriculum> = {
  english,
  "business-english": businessEnglish,
  asl,
  bisindo,
  sibi,
  balinese,
  batak,
  "batak-mandailing": batakMandailing,
  bugis,
  madurese,
  japanese,
  greek,
  spanish,
  french,
  german,
  danish,
  ielts,
  "toefl-itp": toeflItp,
  persian,
  arabic,
  "arabic-egyptian": arabicEgyptian,
  "arabic-levantine": arabicLevantine,
  "arabic-gulf": arabicGulf,
  "arabic-moroccan": arabicMoroccan,
  "arabic-hijazi": arabicHijazi,
  hebrew,
  vietnamese,
  thai,
  filipino,
  korean,
  mandarin,
  "portuguese-pt": portuguesePt,
  "portuguese-br": portugueseBr,
  italian,
  icelandic,
  irish,
  bosnian,
  finnish,
  swedish,
  norwegian,
  russian,
  polish,
  czech,
  javanese,
  sundanese,
  bipa,
  georgian,
  dutch,
  turkish,
  hungarian,
  romanian,
  bulgarian,
  ukrainian,
  khmer,
  lao,
  burmese,
  cantonese,
  hindi,
  urdu,
  malay,
  betawi,
  swahili,
  bengali,
  kazakh,
};

export function getCurriculum(slug: string): LanguageCurriculum | null {
  return registry[slug] ?? null;
}

export { languages, regionLabels, featuredLanguages, getLanguageBySlug, resolveLanguageSlug, examSlugs, displayLangTitle } from "./languages";
export type * from "./types";
