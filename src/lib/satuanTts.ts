/* [tts-satuan-v1] Laporan owner 3 Des 2026 (Meet, Bahas Kuis IELTS Writing): "5 mm"
   dibacakan "5 em em". Simbol satuan (mm, cm, m, km, kg, ml, °C, km/h, m² …) yang
   menempel pada ANGKA diganti nama satuannya dalam bahasa kelas sebelum dikirim ke
   TTS — "160 mm" → "160 millimeters", "28°C" → "28 derajat Celsius". Simbol yang
   diketuk sendirian ("mm") juga dibaca utuh, kecuali satuan satu huruf (m, g, l)
   karena bisa saja memang huruf alfabet yang sedang dipelajari.
   Hanya teks BUNYI & kunci cache — tulisan yang tampil tidak berubah. Teks tanpa
   satuan dikembalikan apa adanya supaya kunci cache audio lama tak bergeser.
   Bahasa yang belum ada di tabel dibiarkan (mesin suaranya membaca sendiri).
   🔴 KEMBAR: src/lib/satuanTts.ts di linguo-landing & linguo-admin-dashboard. */

type Bentuk = string[]; // [tunggal, jamak] — Slavia: [1, 2–4, 5+]
interface Bahasa { spasi: boolean; slavia?: boolean; tunggalDiBawah2?: boolean; s: Record<string, Bentuk> }

const UNIT = ["km/h", "m/s", "km²", "cm²", "m²", "mm", "cm", "km", "mg", "kg", "ml", "°C", "°F", "m", "g", "l", "L"] as const;

const T: Record<string, Bahasa> = {
  en: { spasi: true, s: {
    mm: ["millimeter", "millimeters"], cm: ["centimeter", "centimeters"], m: ["meter", "meters"], km: ["kilometer", "kilometers"],
    mg: ["milligram", "milligrams"], g: ["gram", "grams"], kg: ["kilogram", "kilograms"], ml: ["milliliter", "milliliters"], l: ["liter", "liters"],
    "°C": ["degree Celsius", "degrees Celsius"], "°F": ["degree Fahrenheit", "degrees Fahrenheit"],
    "km/h": ["kilometer per hour", "kilometers per hour"], "m/s": ["meter per second", "meters per second"],
    "m²": ["square meter", "square meters"], "km²": ["square kilometer", "square kilometers"], "cm²": ["square centimeter", "square centimeters"] } },
  id: { spasi: true, s: {
    mm: ["milimeter"], cm: ["sentimeter"], m: ["meter"], km: ["kilometer"], mg: ["miligram"], g: ["gram"], kg: ["kilogram"],
    ml: ["mililiter"], l: ["liter"], "°C": ["derajat Celsius"], "°F": ["derajat Fahrenheit"], "km/h": ["kilometer per jam"],
    "m/s": ["meter per detik"], "m²": ["meter persegi"], "km²": ["kilometer persegi"], "cm²": ["sentimeter persegi"] } },
  de: { spasi: true, s: {
    mm: ["Millimeter"], cm: ["Zentimeter"], m: ["Meter"], km: ["Kilometer"], mg: ["Milligramm"], g: ["Gramm"], kg: ["Kilogramm"],
    ml: ["Milliliter"], l: ["Liter"], "°C": ["Grad Celsius"], "°F": ["Grad Fahrenheit"], "km/h": ["Kilometer pro Stunde"],
    "m/s": ["Meter pro Sekunde"], "m²": ["Quadratmeter"], "km²": ["Quadratkilometer"], "cm²": ["Quadratzentimeter"] } },
  nl: { spasi: true, s: {
    mm: ["millimeter"], cm: ["centimeter"], m: ["meter"], km: ["kilometer"], mg: ["milligram"], g: ["gram"], kg: ["kilogram"],
    ml: ["milliliter"], l: ["liter"], "°C": ["graad Celsius", "graden Celsius"], "°F": ["graad Fahrenheit", "graden Fahrenheit"],
    "km/h": ["kilometer per uur"], "m/s": ["meter per seconde"], "m²": ["vierkante meter"], "km²": ["vierkante kilometer"], "cm²": ["vierkante centimeter"] } },
  fr: { spasi: true, tunggalDiBawah2: true, s: {
    mm: ["millimètre", "millimètres"], cm: ["centimètre", "centimètres"], m: ["mètre", "mètres"], km: ["kilomètre", "kilomètres"],
    mg: ["milligramme", "milligrammes"], g: ["gramme", "grammes"], kg: ["kilogramme", "kilogrammes"], ml: ["millilitre", "millilitres"], l: ["litre", "litres"],
    "°C": ["degré Celsius", "degrés Celsius"], "°F": ["degré Fahrenheit", "degrés Fahrenheit"], "km/h": ["kilomètre heure", "kilomètres heure"],
    "m/s": ["mètre par seconde", "mètres par seconde"], "m²": ["mètre carré", "mètres carrés"], "km²": ["kilomètre carré", "kilomètres carrés"], "cm²": ["centimètre carré", "centimètres carrés"] } },
  es: { spasi: true, s: {
    mm: ["milímetro", "milímetros"], cm: ["centímetro", "centímetros"], m: ["metro", "metros"], km: ["kilómetro", "kilómetros"],
    mg: ["miligramo", "miligramos"], g: ["gramo", "gramos"], kg: ["kilogramo", "kilogramos"], ml: ["mililitro", "mililitros"], l: ["litro", "litros"],
    "°C": ["grado Celsius", "grados Celsius"], "°F": ["grado Fahrenheit", "grados Fahrenheit"], "km/h": ["kilómetro por hora", "kilómetros por hora"],
    "m/s": ["metro por segundo", "metros por segundo"], "m²": ["metro cuadrado", "metros cuadrados"], "km²": ["kilómetro cuadrado", "kilómetros cuadrados"], "cm²": ["centímetro cuadrado", "centímetros cuadrados"] } },
  pt: { spasi: true, s: {
    mm: ["milímetro", "milímetros"], cm: ["centímetro", "centímetros"], m: ["metro", "metros"], km: ["quilômetro", "quilômetros"],
    mg: ["miligrama", "miligramas"], g: ["grama", "gramas"], kg: ["quilograma", "quilogramas"], ml: ["mililitro", "mililitros"], l: ["litro", "litros"],
    "°C": ["grau Celsius", "graus Celsius"], "°F": ["grau Fahrenheit", "graus Fahrenheit"], "km/h": ["quilômetro por hora", "quilômetros por hora"],
    "m/s": ["metro por segundo", "metros por segundo"], "m²": ["metro quadrado", "metros quadrados"], "km²": ["quilômetro quadrado", "quilômetros quadrados"], "cm²": ["centímetro quadrado", "centímetros quadrados"] } },
  it: { spasi: true, s: {
    mm: ["millimetro", "millimetri"], cm: ["centimetro", "centimetri"], m: ["metro", "metri"], km: ["chilometro", "chilometri"],
    mg: ["milligrammo", "milligrammi"], g: ["grammo", "grammi"], kg: ["chilogrammo", "chilogrammi"], ml: ["millilitro", "millilitri"], l: ["litro", "litri"],
    "°C": ["grado Celsius", "gradi Celsius"], "°F": ["grado Fahrenheit", "gradi Fahrenheit"], "km/h": ["chilometro orario", "chilometri orari"],
    "m/s": ["metro al secondo", "metri al secondo"], "m²": ["metro quadrato", "metri quadrati"], "km²": ["chilometro quadrato", "chilometri quadrati"], "cm²": ["centimetro quadrato", "centimetri quadrati"] } },
  tr: { spasi: true, s: {
    mm: ["milimetre"], cm: ["santimetre"], m: ["metre"], km: ["kilometre"], mg: ["miligram"], g: ["gram"], kg: ["kilogram"],
    ml: ["mililitre"], l: ["litre"], "°C": ["santigrat derece"], "°F": ["Fahrenhayt derece"], "km/h": ["kilometre saat"],
    "m/s": ["metre saniye"], "m²": ["metrekare"], "km²": ["kilometrekare"], "cm²": ["santimetrekare"] } },
  ru: { spasi: true, slavia: true, s: {
    mm: ["миллиметр", "миллиметра", "миллиметров"], cm: ["сантиметр", "сантиметра", "сантиметров"], m: ["метр", "метра", "метров"],
    km: ["километр", "километра", "километров"], mg: ["миллиграмм", "миллиграмма", "миллиграммов"], g: ["грамм", "грамма", "граммов"],
    kg: ["килограмм", "килограмма", "килограммов"], ml: ["миллилитр", "миллилитра", "миллилитров"], l: ["литр", "литра", "литров"],
    "°C": ["градус Цельсия", "градуса Цельсия", "градусов Цельсия"], "°F": ["градус Фаренгейта", "градуса Фаренгейта", "градусов Фаренгейта"],
    "km/h": ["километр в час", "километра в час", "километров в час"], "m/s": ["метр в секунду", "метра в секунду", "метров в секунду"],
    "m²": ["квадратный метр", "квадратных метра", "квадратных метров"], "km²": ["квадратный километр", "квадратных километра", "квадратных километров"], "cm²": ["квадратный сантиметр", "квадратных сантиметра", "квадратных сантиметров"] } },
  pl: { spasi: true, slavia: true, s: {
    mm: ["milimetr", "milimetry", "milimetrów"], cm: ["centymetr", "centymetry", "centymetrów"], m: ["metr", "metry", "metrów"],
    km: ["kilometr", "kilometry", "kilometrów"], mg: ["miligram", "miligramy", "miligramów"], g: ["gram", "gramy", "gramów"],
    kg: ["kilogram", "kilogramy", "kilogramów"], ml: ["mililitr", "mililitry", "mililitrów"], l: ["litr", "litry", "litrów"],
    "°C": ["stopień Celsjusza", "stopnie Celsjusza", "stopni Celsjusza"], "°F": ["stopień Fahrenheita", "stopnie Fahrenheita", "stopni Fahrenheita"],
    "km/h": ["kilometr na godzinę", "kilometry na godzinę", "kilometrów na godzinę"], "m/s": ["metr na sekundę", "metry na sekundę", "metrów na sekundę"],
    "m²": ["metr kwadratowy", "metry kwadratowe", "metrów kwadratowych"], "km²": ["kilometr kwadratowy", "kilometry kwadratowe", "kilometrów kwadratowych"], "cm²": ["centymetr kwadratowy", "centymetry kwadratowe", "centymetrów kwadratowych"] } },
  ar: { spasi: true, s: {
    mm: ["مليمتر"], cm: ["سنتيمتر"], m: ["متر"], km: ["كيلومتر"], mg: ["مليغرام"], g: ["غرام"], kg: ["كيلوغرام"],
    ml: ["مليلتر"], l: ["لتر"], "°C": ["درجة مئوية"], "°F": ["درجة فهرنهايت"], "km/h": ["كيلومتر في الساعة"],
    "m/s": ["متر في الثانية"], "m²": ["متر مربع"], "km²": ["كيلومتر مربع"], "cm²": ["سنتيمتر مربع"] } },
  ja: { spasi: false, s: {
    mm: ["ミリメートル"], cm: ["センチメートル"], m: ["メートル"], km: ["キロメートル"], mg: ["ミリグラム"], g: ["グラム"], kg: ["キログラム"],
    ml: ["ミリリットル"], l: ["リットル"], "°C": ["度"], "°F": ["華氏度"], "km/h": ["キロメートル毎時"],
    "m/s": ["メートル毎秒"], "m²": ["平方メートル"], "km²": ["平方キロメートル"], "cm²": ["平方センチメートル"] } },
  zh: { spasi: false, s: {
    mm: ["毫米"], cm: ["厘米"], m: ["米"], km: ["公里"], mg: ["毫克"], g: ["克"], kg: ["公斤"],
    ml: ["毫升"], l: ["升"], "°C": ["摄氏度"], "°F": ["华氏度"], "km/h": ["公里每小时"],
    "m/s": ["米每秒"], "m²": ["平方米"], "km²": ["平方公里"], "cm²": ["平方厘米"] } },
  ko: { spasi: false, s: {
    mm: ["밀리미터"], cm: ["센티미터"], m: ["미터"], km: ["킬로미터"], mg: ["밀리그램"], g: ["그램"], kg: ["킬로그램"],
    ml: ["밀리리터"], l: ["리터"], "°C": ["도"], "°F": ["화씨 도"],
    "m²": ["제곱미터"], "km²": ["제곱킬로미터"], "cm²": ["제곱센티미터"] } },
};
const ALIAS: Record<string, string> = { ms: "id", uk: "ru" };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const ALT = UNIT.map(escape).join("|");
// Angka (1.5 / 1,5 / 1 000) + spasi opsional + simbol; sesudahnya bukan huruf/angka.
const RE_ANGKA = new RegExp(`(\\d+(?:[.,]\\d+)?)([ \\u00A0\\u202F]?)(${ALT})(?![\\p{L}\\p{N}])`, "gu");
const ADA_SATUAN = new RegExp(`\\d[ \\u00A0\\u202F]?(?:${ALT})(?![\\p{L}\\p{N}])`, "u");

function tabel(kode: string | null | undefined): Bahasa | null {
  const b = String(kode || "").toLowerCase().split(/[-_@]/)[0];
  return T[ALIAS[b] ?? b] ?? null;
}

function pilihBentuk(t: Bahasa, bentuk: Bentuk, angka: string | null): string {
  if (bentuk.length === 1 || angka == null) return bentuk[0];
  const n = Number(angka.replace(",", "."));
  if (!Number.isFinite(n)) return bentuk[bentuk.length - 1];
  if (t.slavia) {
    if (!Number.isInteger(n)) return bentuk[1];
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return bentuk[0];
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return bentuk[1];
    return bentuk[2];
  }
  if (t.tunggalDiBawah2) return Math.abs(n) < 2 ? bentuk[0] : bentuk[1];
  return n === 1 ? bentuk[0] : bentuk[1];
}

/** Ganti simbol satuan dengan namanya untuk TTS. Tanpa satuan → teks yang sama persis. */
export function bacaSatuan(teks: string, kode: string | null | undefined): string {
  const t = tabel(kode);
  if (!t || !teks) return teks;
  const s0 = teks.replace(/(\d ?)[º˚](?=[CF]\b)/g, "$1°");
  // Simbol yang diketuk sendirian ("mm", "km/h") — bukan satuan satu huruf.
  const lepas = s0.trim().replace(/[.,;:!?]+$/, "");
  if ((lepas.length >= 2) && t.s[lepas === "L" ? "l" : lepas]) return t.s[lepas][0];
  if (!ADA_SATUAN.test(s0)) return teks;
  return s0.replace(RE_ANGKA, (_m, angka: string, _sp: string, unit: string) => {
    const bentuk = t.s[unit === "L" ? "l" : unit];
    if (!bentuk) return _m;
    return `${angka}${t.spasi ? " " : ""}${pilihBentuk(t, bentuk, angka)}`;
  });
}
