/* [tts-anak-v2] Suara bawaan slide dek Kids (Gemini, anak) — diisi SlideCard, dibaca semua
   bagian slide yang berbunyi. Kosong = dek biasa. 🔴 KEMBAR landing & dashboard. */
import { createContext, useContext } from "react";

export const KonteksSuaraKids = createContext<string | undefined>(undefined);
export const useSuaraKids = () => useContext(KonteksSuaraKids);
