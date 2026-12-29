"use client";
/* [boot-splash-v1] Dipasang di src/app/akun/layout.tsx SESUDAH {children}: efeknya
   jalan setelah efek halaman, jadi penahan (BootLoader/BootHold) yang terpasang di
   commit pertama sudah tercatat sebelum tirai diperiksa. */
import { useEffect, useLayoutEffect } from "react";
import { markAppMounted } from "@/lib/bootSplash";

export default function BootSettle() {
  /* [boot-splash-v2] Masuk /akun lewat pindah halaman (bukan muat penuh): React menggambar
     tirai baru, tapi skrip inline-nya tidak jalan lagi — sembunyikan sebelum terpaint. */
  useLayoutEffect(() => {
    const w = window as { __bootSplashDismiss?: () => void; __bootSplashSelesai?: boolean };
    if (w.__bootSplashDismiss && !w.__bootSplashSelesai) return;
    const el = document.getElementById("boot-splash");
    if (el) el.style.display = "none";
  }, []);
  useEffect(() => { markAppMounted(); }, []);
  return null;
}
