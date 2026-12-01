"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { Clock, ArrowLeft, MessageCircle, Share2, Send, Copy, Check, ChevronUp, Volume2, Target, GraduationCap, Globe, Star, Rocket, CalendarDays, BookOpen, Hand } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// ========== SCROLL TO TOP ==========
function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full bg-[#1A9E9E] hover:bg-[#178585] text-white shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
    >
      <ChevronUp className="w-5 h-5" />
    </button>
  );
}

const SUPABASE_URL = "https://jbtgciepdmqxxcjflrxz.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpidGdjaWVwZG1xeHhjamZscnh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwMzE1MjMsImV4cCI6MjA5MDYwNzUyM30.29Md_mApQjnCoCzYAKcvLU2CB7Y3KZzyepSMcvV_7hs";

interface BlogPost {
  id: string; slug: string; title: string; content: string;
  excerpt?: string; cover_image?: string; category?: string;
  tags?: string[]; status: string; published_at: string;
  created_at: string; view_count?: number;
}

interface Comment {
  id: string; author_name: string; content: string; created_at: string;
  admin_reply?: string; admin_reply_at?: string;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Tips: { bg: "bg-violet-100", text: "text-violet-700" },
  Edukasi: { bg: "bg-rose-100", text: "text-rose-700" },
  Fun: { bg: "bg-emerald-50", text: "text-emerald-700" },
  Grammar: { bg: "bg-pink-100", text: "text-pink-700" },
};

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const months = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function timeAgo(dateStr: string) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`;
  return formatDate(dateStr);
}

function readTime(content: string) {
  const text = content?.replace(/<[^>]*>/g, "") || "";
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Generate visitor hash (simple, no PII)
function getVisitorHash(): string {
  let hash = localStorage.getItem("linguo_visitor");
  if (!hash) {
    hash = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("linguo_visitor", hash);
  }
  return hash;
}

function CategoryBadge({ category }: { category?: string }) {
  const c = category && CATEGORY_COLORS[category] ? CATEGORY_COLORS[category] : { bg: "bg-slate-100", text: "text-slate-600" };
  return <span className={"inline-block px-3 py-1 rounded-full text-xs font-semibold " + c.bg + " " + c.text}>{category || "Artikel"}</span>;
}

function RelatedCard({ post }: { post: BlogPost }) {
  return (
    <Link href={"/blog/" + post.slug} className="group bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-xl hover:border-[#1A9E9E]/20 transition-all duration-300">
      <div className="relative aspect-[16/10] overflow-hidden">
        {post.cover_image ? (
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1A9E9E]/10 via-[#2ABFBF]/10 to-[#1A9E9E]/20 flex items-center justify-center">
            <span className="text-[#1A9E9E]/20 text-5xl font-black">{post.title?.[0] || "L"}</span>
          </div>
        )}
      </div>
      <div className="p-5">
        <CategoryBadge category={post.category} />
        <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2 mt-2.5 group-hover:text-[#1A9E9E] transition-colors">{post.title}</h3>
        <span className="text-[11px] text-slate-400 mt-2.5 block">{formatDate(post.published_at)}</span>
      </div>
    </Link>
  );
}

// ========== READING CONTROLS (font size + dark mode) ==========
function ReadingControls({ fontSize, setFontSize, darkMode, setDarkMode }: {
  fontSize: "s" | "m" | "l"; setFontSize: (s: "s" | "m" | "l") => void;
  darkMode: boolean; setDarkMode: (b: boolean) => void;
}) {
  const sizes: { key: "s" | "m" | "l"; label: string }[] = [
    { key: "s", label: "A" },
    { key: "m", label: "A" },
    { key: "l", label: "A" },
  ];
  return (
    <div className="flex items-center gap-3">
      {/* Font size */}
      <div className={`flex items-center rounded-full p-0.5 ${darkMode ? "bg-slate-700" : "bg-slate-100"}`}>
        {sizes.map((s, i) => (
          <button key={s.key} onClick={() => setFontSize(s.key)}
            className={`px-2.5 py-1 rounded-full text-center transition-all font-semibold leading-none ${
              fontSize === s.key
                ? darkMode ? "bg-slate-600 text-white shadow-sm" : "bg-white text-slate-900 shadow-sm"
                : darkMode ? "text-slate-400 hover:text-slate-200" : "text-slate-400 hover:text-slate-600"
            }`}
            title={`Font ${s.key === "s" ? "kecil" : s.key === "m" ? "sedang" : "besar"}`}
            style={{ fontSize: i === 0 ? "12px" : i === 1 ? "15px" : "18px" }}
          >{s.label}</button>
        ))}
      </div>
      {/* Dark/Light */}
      <button onClick={() => setDarkMode(!darkMode)}
        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
          darkMode
            ? "bg-slate-700 text-amber-400 hover:bg-slate-600"
            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
        }`}
        title={darkMode ? "Light mode" : "Dark mode"}
      >
        {darkMode ? (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
        ) : (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
        )}
      </button>
    </div>
  );
}

// ========== CLAP BUTTON (Medium-style) ==========
function ClapButton({ postId }: { postId: string }) {
  const [claps, setClaps] = useState(0);
  const [myClaps, setMyClaps] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [showCount, setShowCount] = useState(false);
  const myClapsRef = useRef(0);
  const writeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const myRowIdRef = useRef<string | null>(null);

  useEffect(() => {
    const hash = getVisitorHash();
    fetch(`${SUPABASE_URL}/rest/v1/blog_claps?post_id=eq.${postId}&select=id,clap_count,visitor_hash`, {
      headers: { apikey: SUPABASE_KEY }
    }).then(r => r.json()).then((data: any[]) => {
      const rows = data || [];
      const total = rows.reduce((sum: number, c: any) => sum + (c.clap_count || 0), 0);
      setClaps(total);
      // Restore clap count dari kunjungan sebelumnya agar upsert tidak overwrite ke nilai kecil
      const myRow = rows.find((c: any) => c.visitor_hash === hash);
      if (myRow?.clap_count) {
        myClapsRef.current = myRow.clap_count;
        myRowIdRef.current = myRow.id ?? null;
        setMyClaps(myRow.clap_count);
      }
    }).catch(() => {});
  }, [postId]);

  const doClap = useCallback(() => {
    if (myClapsRef.current >= 50) return;
    myClapsRef.current += 1;
    setMyClaps(myClapsRef.current);
    setClaps(prev => prev + 1);
    setAnimating(true);
    setShowCount(true);
    setTimeout(() => setAnimating(false), 300);
    setTimeout(() => setShowCount(false), 2000);

    if (writeTimerRef.current) clearTimeout(writeTimerRef.current);
    writeTimerRef.current = setTimeout(async () => {
      try {
        const hash = getVisitorHash();
        if (myRowIdRef.current) {
          // Row sudah ada → PATCH (update in-place, tidak perlu conflict resolution)
          await fetch(`${SUPABASE_URL}/rest/v1/blog_claps?id=eq.${myRowIdRef.current}`, {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: "Bearer " + SUPABASE_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ clap_count: myClapsRef.current }),
          });
        } else {
          // Row belum ada → POST baru, simpan ID untuk update berikutnya
          const res = await fetch(SUPABASE_URL + "/rest/v1/blog_claps", {
            method: "POST",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: "Bearer " + SUPABASE_KEY,
              "Content-Type": "application/json",
              Prefer: "return=representation",
            },
            body: JSON.stringify({ post_id: postId, visitor_hash: hash, clap_count: myClapsRef.current }),
          });
          const rows = await res.json().catch(() => []);
          if (rows?.[0]?.id) myRowIdRef.current = rows[0].id;
        }
      } catch {}
    }, 800);
  }, [postId]);

  return (
    <button
      onClick={doClap}
      aria-label={`Clap — ${claps} claps`}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 select-none ${
        myClaps > 0
          ? "border-[#1A9E9E] bg-[#1A9E9E]/5 text-[#1A9E9E]"
          : "border-slate-200 bg-white text-slate-500 hover:border-[#1A9E9E]/40 hover:text-[#1A9E9E]"
      }`}
    >
      <span className={`flex transition-transform duration-150 ${animating ? "scale-125" : "scale-100"}`}>
        <Hand className="w-5 h-5" />
      </span>
      <span className="text-sm font-semibold tabular-nums">{claps}</span>
      {showCount && myClaps > 0 && (
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-[#1A9E9E] animate-bounce pointer-events-none">
          +{myClaps}
        </span>
      )}
    </button>
  );
}


// ========== SHARE BUTTONS ==========
function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const shareX = () => window.open(
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    "_blank"
  );

  const shareWa = () => window.open(
    `https://wa.me/?text=${encodeURIComponent(title + " " + url)}`,
    "_blank"
  );

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-400 mr-1 hidden sm:block">Bagikan:</span>
      <button onClick={shareWa} title="Bagikan ke WhatsApp"
        className="w-9 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 flex items-center justify-center transition-colors">
        <Share2 className="w-4 h-4" />
      </button>
      <button onClick={shareX} title="Bagikan ke X/Twitter"
        className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors">
        <MessageCircle className="w-4 h-4" />
      </button>
      <button onClick={copyLink} title="Salin link"
        className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors">
        {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
}

// ========== COMMENTS SECTION ==========
function CommentsSection({ postId }: { postId: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch(
      `${SUPABASE_URL}/rest/v1/blog_comments?post_id=eq.${postId}&order=created_at.desc&select=*`,
      { headers: { apikey: SUPABASE_KEY } }
    )
      .then(r => r.json())
      .then(data => setComments(data || []))
      .catch(() => {});
  }, [postId]);

  const submit = async () => {
    if (!name.trim() || !text.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/blog_comments`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ post_id: postId, author_name: name.trim(), content: text.trim() }),
      });
      if (res.ok) {
        const [newComment] = await res.json();
        setComments(prev => [newComment, ...prev]);
        setText("");
        setSent(true);
        setTimeout(() => setSent(false), 3000);
      }
    } catch {} finally { setSending(false); }
  };

  return (
    <div className="comment-section border-t border-slate-100 pt-10 mb-16">
      <h3 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
        Komentar <span className="text-sm font-normal text-slate-400">({comments.length})</span>
      </h3>

      {/* Comment Form */}
      <div className="comment-form bg-slate-50 rounded-2xl p-5 sm:p-6 mb-8">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Nama kamu"
          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#1A9E9E] focus:ring-2 focus:ring-[#1A9E9E]/10 mb-3 font-medium"
        />
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Tulis komentar..."
          rows={3}
          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#1A9E9E] focus:ring-2 focus:ring-[#1A9E9E]/10 resize-y mb-3"
        />
        <div className="flex items-center justify-between">
          {sent && <span className="text-xs text-emerald-600 font-medium inline-flex items-center gap-1">Komentar terkirim! <Check className="w-3.5 h-3.5" /></span>}
          {!sent && <span />}
          <button
            onClick={submit}
            disabled={sending || !name.trim() || !text.trim()}
            className="flex items-center gap-2 bg-[#1A9E9E] hover:bg-[#178585] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
            {sending ? "Mengirim..." : "Kirim"}
          </button>
        </div>
      </div>

      {/* Comment List */}
      {comments.length > 0 && (
        <div className="space-y-5">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1A9E9E] to-[#2ABFBF] flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                {c.author_name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="comment-author-name text-sm font-bold text-slate-900">{c.author_name}</span>
                  <span className="comment-timestamp text-xs text-slate-400">{timeAgo(c.created_at)}</span>
                </div>
                <p className="comment-content text-sm text-slate-600 mt-1 leading-relaxed whitespace-pre-line">{c.content}</p>
                {c.admin_reply && (
                  <div className="mt-3 pl-3 border-l-2 border-[#1A9E9E]/40">
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-5 h-5 rounded-full bg-[#1A9E9E] flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-[8px] font-bold">L</span>
                      </div>
                      <span className="admin-reply-name text-xs font-bold text-[#1A9E9E]">Linguo Team</span>
                      {c.admin_reply_at && <span className="comment-timestamp text-xs text-slate-400">{timeAgo(c.admin_reply_at)}</span>}
                    </div>
                    <p className="admin-reply-content text-sm text-slate-500 leading-relaxed whitespace-pre-line">{c.admin_reply}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {comments.length === 0 && (
        <p className="no-comments-text text-sm text-slate-400 text-center py-6">Belum ada komentar. Jadi yang pertama!</p>
      )}
    </div>
  );
}

// ========== ARTICLE CSS ==========
const ARTICLE_CSS = `
/* Reuse the self-hosted Plus Jakarta Sans from the root layout (next/font) —
   no render-blocking @import to fonts.googleapis.com. */
.blog-page { font-family: var(--font-jakarta), -apple-system, BlinkMacSystemFont, sans-serif; }

.article-body h2 {
  font-size: 1.625rem;
  font-weight: 800;
  color: #0f172a;
  margin-top: 2.5rem;
  margin-bottom: 1rem;
  line-height: 1.3;
  letter-spacing: -0.02em;
}
.article-body h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
}
.article-body { max-width: 100%; overflow-wrap: break-word; word-break: break-word; }
.article-body p {
  color: #1e293b;
  line-height: 1.85;
  margin-bottom: 1.5rem;
  font-size: 1.0625rem;
}
.article-body strong { color: #0f172a; font-weight: 700; }
.article-body a { color: #1A9E9E; text-decoration: underline; text-underline-offset: 2px; font-weight: 500; word-break: break-word; overflow-wrap: break-word; }
.article-body a:hover { color: #178585; }
.article-body ul, .article-body ol {
  margin: 1.25rem 0;
  padding-left: 1.75rem;
  color: #1e293b;
}
.article-body li { margin-bottom: 0.625rem; line-height: 1.75; font-size: 1.0625rem; }
.article-body blockquote {
  border-left: 4px solid #1A9E9E;
  padding: 1.25rem 1.5rem;
  margin: 2rem 0;
  background: linear-gradient(135deg, #f0fdfa 0%, #f8fafc 100%);
  border-radius: 0 1rem 1rem 0;
  color: #334155;
  font-style: italic;
  font-size: 1.0625rem;
  line-height: 1.75;
}
/* Tables */
.article-body table {
  width: 100%;
  border-collapse: collapse;
  margin: 1.5rem 0;
  font-size: 0.95rem;
  border-radius: 0.75rem;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}
.article-body thead tr {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}
.article-body th {
  padding: 0.75rem 1rem;
  font-weight: 700;
  text-align: left;
  color: #0f172a;
  font-size: 0.875rem;
  border-bottom: 2px solid #e2e8f0;
  letter-spacing: -0.01em;
}
.article-body td {
  padding: 0.75rem 1rem;
  color: #1e293b;
  border-bottom: 1px solid #f1f5f9;
  line-height: 1.6;
}
.article-body tbody tr:hover {
  background-color: #f8fafc;
}
.article-body tbody tr:last-child td {
  border-bottom: none;
}

/* ── TTS Annotation ── */
.linguo-tts {
  background: rgba(26,158,158,0.10);
  border: 1.5px dashed rgba(26,158,158,0.45);
  border-radius: 4px;
  padding: 1px 6px;
  cursor: pointer;
  display: inline;
  transition: background 0.15s, border-color 0.15s;
  /* [blog-tts-bungkus-v1] Bug Tracker ccc9943c (Intan, 21 Nov 2026): kalimat panjang
     (mis. contoh perkenalan Jepang) dulu nowrap → menjebol layar ke kanan. Sekarang
     turun ke baris berikut seperti teks biasa. !important karena CMS lama menyimpan
     white-space:nowrap sebagai style inline di tiap anotasi. Kata CJK tanpa spasi
     dipatahkan per karakter (overflow-wrap:anywhere). */
  white-space: normal !important;
  overflow-wrap: anywhere;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}
.linguo-tts:hover {
  background: rgba(26,158,158,0.22);
  border-color: rgba(26,158,158,0.8);
}
.linguo-tts.speaking {
  background: rgba(26,158,158,0.30);
  border-style: solid;
  border-color: #1A9E9E;
  animation: tts-pulse 0.8s ease-in-out infinite alternate;
}
@keyframes tts-pulse {
  from { box-shadow: 0 0 0 0 rgba(26,158,158,0.4); }
  to   { box-shadow: 0 0 0 4px rgba(26,158,158,0); }
}
/* Ikon speaker (Lucide, di-inject via JS menggantikan emoji 🔊) */
.linguo-tts .tts-ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: -0.15em;
  width: 1em;
  height: 1em;
  margin-right: 0.3em;
  color: #1A9E9E;
  flex-shrink: 0;
}
.linguo-tts .tts-ico svg { width: 100%; height: 100%; }
.blog-dark .linguo-tts .tts-ico { color: #5eead4; }
.linguo-tts.speaking .tts-ico { animation: tts-ico-bounce 0.7s ease-in-out infinite; }
@keyframes tts-ico-bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.18); }
}
/* Loading: spinner menggantikan ikon saat audio Gemini sedang digenerate */
.linguo-tts.loading .tts-ico svg { display: none; }
.linguo-tts.loading .tts-ico::after {
  content: "";
  width: 0.85em;
  height: 0.85em;
  border: 2px solid rgba(26,158,158,0.3);
  border-top-color: #1A9E9E;
  border-radius: 50%;
  animation: tts-spin 0.6s linear infinite;
}
@keyframes tts-spin { to { transform: rotate(360deg); } }
/* Karaoke: tiap kata jadi span, di-highlight sinkron dgn audio */
.linguo-tts .tts-word {
  transition: color 0.12s ease, background 0.12s ease;
  border-radius: 3px;
  padding: 0 0.5px;
}
.linguo-tts .tts-word.done { color: #0f766e; }
.linguo-tts .tts-word.active {
  background: #1A9E9E;
  color: #fff;
  box-shadow: 0 0 0 2px rgba(26,158,158,0.25);
}
.blog-dark .linguo-tts .tts-word.done { color: #5eead4; }
.blog-dark .linguo-tts .tts-word.active { background: #2dd4bf; color: #042f2e; }

/* ── Dialog Block ── */
.linguo-dialog {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  margin: 1.5rem 0;
  font-size: 0.95rem;
}
.linguo-dialog .dialog-line {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
}
.linguo-dialog .dialog-a {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}
.linguo-dialog .dialog-b {
  background: white;
}
.blog-dark .linguo-dialog {
  border-color: #334155;
}
.blog-dark .linguo-dialog .dialog-a {
  background: #1e293b;
  border-bottom-color: #334155;
}
.blog-dark .linguo-dialog .dialog-b {
  background: #0f172a;
}
.blog-dark .linguo-tts {
  background: rgba(26,158,158,0.15);
  border-color: rgba(26,158,158,0.4);
}

.article-body img {
  border-radius: 1rem;
  margin: 2rem 0;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}
.article-body hr {
  border: none;
  border-top: 2px solid #f1f5f9;
  margin: 2.5rem 0;
}

/* YouTube Embed */
.article-body figure.youtube-embed {
  margin: 2rem 0;
  border-radius: 1rem;
  overflow: hidden;
  background: #0f172a;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.12);
  position: relative;
  width: 100%;
  padding-bottom: 56.25%;
  height: 0;
}
.article-body figure.youtube-embed iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 1rem;
  display: block;
  border: none;
}

/* Audio Player */
.article-body figure.audio-embed {
  margin: 1.5rem 0;
  background: linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%);
  border: 1px solid #99f6e4;
  border-radius: 1rem;
  padding: 1rem 1.25rem;
  box-shadow: 0 1px 3px rgba(20, 184, 166, 0.08);
}
.article-body figure.audio-embed audio { width: 100%; display: block; height: 42px; border-radius: 0.5rem; }
.article-body figure.audio-embed figcaption {
  font-size: 0.8125rem; color: #0f766e; margin-top: 0.625rem;
  font-weight: 500; display: flex; align-items: center; gap: 0.375rem;
}
.article-body figure.audio-embed figcaption::before {
  content: ""; display: inline-block; width: 0.95rem; height: 0.95rem; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'/><path d='M15.54 8.46a5 5 0 0 1 0 7.07'/><path d='M19.07 4.93a10 10 0 0 1 0 14.14'/></svg>") center/contain no-repeat;
  mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'/><path d='M15.54 8.46a5 5 0 0 1 0 7.07'/><path d='M19.07 4.93a10 10 0 0 1 0 14.14'/></svg>") center/contain no-repeat;
}

/* Video Player */
.article-body figure.video-embed {
  margin: 2rem 0;
  border-radius: 1rem;
  overflow: hidden;
  background: #0f172a;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.12);
}
.article-body figure.video-embed video { width: 100%; display: block; border-radius: 1rem; }
.article-body figure.video-embed figcaption {
  font-size: 0.8125rem; color: #94a3b8; padding: 0.625rem 1rem;
  font-weight: 500; display: flex; align-items: center; gap: 0.375rem;
}
.article-body figure.video-embed figcaption::before {
  content: ""; display: inline-block; width: 0.95rem; height: 0.95rem; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect width='18' height='18' x='3' y='3' rx='2'/><path d='M7 3v18'/><path d='M3 7.5h4'/><path d='M3 12h18'/><path d='M3 16.5h4'/><path d='M17 3v18'/><path d='M17 7.5h4'/><path d='M17 16.5h4'/></svg>") center/contain no-repeat;
  mask: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect width='18' height='18' x='3' y='3' rx='2'/><path d='M7 3v18'/><path d='M3 7.5h4'/><path d='M3 12h18'/><path d='M3 16.5h4'/><path d='M17 3v18'/><path d='M17 16.5h4'/></svg>") center/contain no-repeat;
}

/* Font size variants */
.text-size-s .article-body p,
.text-size-s .article-body li { font-size: 0.9375rem; line-height: 1.75; }
.text-size-s .article-body h2 { font-size: 1.375rem; }
.text-size-s .article-body h3 { font-size: 1.125rem; }

.text-size-l .article-body p,
.text-size-l .article-body li { font-size: 1.1875rem; line-height: 1.9; }
.text-size-l .article-body h2 { font-size: 1.875rem; }
.text-size-l .article-body h3 { font-size: 1.5rem; }

/* Dark mode */
.blog-dark { background-color: #0f172a; color: #e2e8f0; }
.blog-dark nav { background: rgba(15,23,42,0.95) !important; border-color: #1e293b !important; }
.blog-dark nav a, .blog-dark nav span { color: #94a3b8 !important; }
.blog-dark nav a:hover { color: #e2e8f0 !important; }
.blog-dark .article-meta-card { background: #1e293b; border-color: #334155; }
.blog-dark .article-body h2 { color: #f1f5f9; border-color: #334155; }
.blog-dark .article-body h3 { color: #f1f5f9; }
.blog-dark .article-body p { color: #cbd5e1; }
.blog-dark .article-body strong { color: #f1f5f9; }
.blog-dark .article-body li { color: #cbd5e1; }
.blog-dark .article-body a { color: #2dd4bf; }
.blog-dark .article-body blockquote { background: #1e293b; border-color: #2dd4bf; color: #94a3b8; }
.blog-dark .article-body table { border-color: #334155; }
.blog-dark .article-body th { background: #1e293b; color: #e2e8f0; border-color: #334155; }
.blog-dark .article-body td { color: #e2e8f0 !important; border-color: #334155; }
.blog-dark .article-body tbody tr:hover { background-color: #1e293b; }
.blog-dark .comment-section { border-color: #334155; }
.blog-dark .comment-form { background: #1e293b; }
.blog-dark .comment-form input, .blog-dark .comment-form textarea {
  background: #0f172a; border-color: #334155; color: #e2e8f0;
}
.blog-dark .social-bar { border-color: #334155; }
.blog-dark .tag-bottom { border-color: #334155; }
.blog-dark .related-card { background: #1e293b; border-color: #334155; }
.blog-dark .related-card h3 { color: #e2e8f0; }

/* ── Dark mode: article meta card ── */
.blog-dark .article-meta-card { color: #e2e8f0; }
.blog-dark .article-meta-card h1 { color: #f1f5f9; }
.blog-dark .article-meta-card span,
.blog-dark .article-meta-card div { color: #94a3b8; }
.blog-dark .article-meta-card .author-block-name { color: #f1f5f9 !important; }

/* ── Dark mode: comment section text ── */
.blog-dark .comment-section > h3 { color: #f1f5f9 !important; }
.blog-dark .comment-section .comment-author-name { color: #f1f5f9 !important; }
.blog-dark .comment-section .comment-timestamp { color: #64748b !important; }
.blog-dark .comment-section .comment-content { color: #cbd5e1 !important; }
.blog-dark .comment-section .no-comments-text { color: #475569 !important; }
.blog-dark .comment-section .admin-reply-name { color: #2dd4bf !important; }
.blog-dark .comment-section .admin-reply-content { color: #94a3b8 !important; }

/* ── Dark mode: tags bottom ── */
.blog-dark .tag-bottom .tags-label { color: #64748b !important; }
.blog-dark .tag-bottom .tag-chip {
  background: #1e293b !important;
  border-color: #334155 !important;
  color: #94a3b8 !important;
}
.blog-dark .tag-bottom .tag-chip:hover { color: #2dd4bf !important; border-color: #2dd4bf !important; }

/* ── Dark mode: feature chips below CTA ── */
.blog-dark .feature-chip { background: #1e293b !important; border-color: #334155 !important; }
.blog-dark .feature-chip .chip-label { color: #e2e8f0 !important; }
.blog-dark .feature-chip .chip-sub { color: #64748b !important; }

/* Responsive */
@media (max-width: 640px) {
  .article-body h2 { font-size: 1.375rem; }
  .article-body p, .article-body li { font-size: 1rem; }
  .article-body figure.youtube-embed { margin: 1.5rem -1.5rem; border-radius: 0; }
  .article-body figure.youtube-embed iframe { border-radius: 0; }
  .article-body figure.audio-embed { margin: 1rem 0; padding: 0.75rem; }
  .article-body figure.video-embed { margin: 1.5rem -1.5rem; border-radius: 0; }
  .article-body figure.video-embed video { border-radius: 0; }
}
`;

// ── TTS language → locale mapping ────────────────────────────────────────────
function langToLocale(lang: string): string {
  const map: Record<string, string> = {
    id: "id-ID", en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE",
    ja: "ja-JP", ko: "ko-KR", zh: "zh-CN", ar: "ar-SA", ru: "ru-RU",
    it: "it-IT", pt: "pt-BR", nl: "nl-NL", sv: "sv-SE", pl: "pl-PL",
    tr: "tr-TR", vi: "vi-VN", th: "th-TH", hi: "hi-IN",
    // [blog-tts-azure-v1] bahasa minoritas — hanya berguna kalau perangkat pembaca punya suaranya
    lo: "lo-LA", km: "km-KH", my: "my-MM", ka: "ka-GE", fa: "fa-IR", uz: "uz-UZ", ga: "ga-IE",
    mn: "mn-MN", ne: "ne-NP", si: "si-LK", am: "am-ET", hy: "hy-AM", az: "az-AZ", kk: "kk-KZ",
  };
  return map[lang] ?? lang;
}

/* [blog-tts-azure-v1] Bug Tracker 015f7334 (Intan, 23 Okt 2026): saat server gagal, fallback
   Web Speech dulu TETAP bicara walau browser tidak punya suara bahasanya — utterance.voice
   kosong → browser memakai suara default (Indonesia/Inggris) membaca aksara Laos, hasilnya
   "suara tidak relevan". Sekarang: tanpa suara yang cocok, tombolnya diberi tanda & pesan
   singkat, bukan bunyi bahasa lain. Daftar suara bisa belum termuat (Chrome memuatnya
   asinkron) — kalau daftarnya kosong sama sekali, perilaku lama dipertahankan. */
let noVoiceNoteTimer: ReturnType<typeof setTimeout> | null = null;
function showNoVoiceNote(ttsEl: HTMLElement, lang: string) {
  const prev = ttsEl.getAttribute("title");
  ttsEl.setAttribute("title", `Suara untuk bahasa "${lang}" belum tersedia di perangkat ini`);
  ttsEl.classList.add("tts-no-voice");
  if (noVoiceNoteTimer) clearTimeout(noVoiceNoteTimer);
  noVoiceNoteTimer = setTimeout(() => {
    ttsEl.classList.remove("tts-no-voice");
    if (prev) ttsEl.setAttribute("title", prev); else ttsEl.removeAttribute("title");
  }, 2500);
}

// [blog-tts-daerah-v3] Bali & Banjar belum punya suara → teksnya tampil biasa, tanpa tombol suara.
const TANPA_SUARA = new Set(["ban", "bjn"]);

// Pilihan suara Gemini TTS (prebuilt voices). Semua multilingual — autodetect bahasa dari teks.
// Daftar lengkap: https://ai.google.dev/gemini-api/docs/speech-generation
const TTS_VOICES: { id: string; label: string }[] = [
  { id: "Aoede", label: "Aoede · lembut" },
  { id: "Kore", label: "Kore · tegas" },
  { id: "Puck", label: "Puck · ceria" },
  { id: "Zephyr", label: "Zephyr · cerah" },
  { id: "Charon", label: "Charon · informatif" },
  { id: "Fenrir", label: "Fenrir · bersemangat" },
  { id: "Leda", label: "Leda · muda" },
  { id: "Orus", label: "Orus · mantap" },
];

// Ikon speaker (Lucide Volume2) sbg SVG mentah — di-inject ke anotasi .linguo-tts
// menggantikan emoji 🔊. currentColor mengikuti warna .tts-ico (teal).
const VOLUME_ICON_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;


export default function ArticleContent({ post, relatedPosts }: { post: BlogPost; relatedPosts: BlogPost[] }) {
  const shareUrl = typeof window !== "undefined" ? window.location.href : `https://linguo.id/blog/${post.slug}`;

  // Voice TTS terpilih. Dibaca di dalam handler click via ref karena handler dipasang sekali (deps []).
  const voiceRef = useRef<string>("Aoede");


  // ── Track page view (VERBOSE DEBUG MODE) ──
  // TODO: ganti ke silent fire-and-forget setelah confirmed jalan
  useEffect(() => {
    if (!post?.slug) {
      console.warn("[BlogTracker] skip: no post.slug");
      return;
    }

    const endpoint = SUPABASE_URL + "/rest/v1/blog_page_views";
    const payload = {
      post_slug: post.slug,
      referrer: document.referrer || null,
      user_agent: navigator.userAgent || null,
    };

    console.log("[BlogTracker] sending →", endpoint, payload);

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (res.ok) {
          console.log("[BlogTracker] ✅ inserted", res.status, "for slug:", post.slug);
        } else {
          const body = await res.text().catch(() => "(no body)");
          console.error("[BlogTracker] ❌ failed", res.status, res.statusText, "→", body);
        }
      })
      .catch((err) => {
        console.error("[BlogTracker] ❌ network error:", err);
      });
  }, [post?.slug]);

  // YouTube hydration
  useEffect(() => {
    const hydrateYouTube = () => {
      const figures = document.querySelectorAll<HTMLElement>(".article-body figure.youtube-embed");
      figures.forEach(fig => {
        const id = fig.getAttribute("data-youtube-id");
        if (!id) return;
        const existing = fig.querySelector("iframe");
        if (existing && existing.src.includes(id)) return;
        const iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + id;
        iframe.setAttribute("frameborder", "0");
        iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("loading", "lazy");
        iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
        iframe.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:1rem;";
        fig.innerHTML = "";
        fig.appendChild(iframe);
      });
    };
    requestAnimationFrame(() => { requestAnimationFrame(hydrateYouTube); });
  }, [post?.content]);

  // ── Enhance anotasi TTS: ganti emoji 🔊 dgn ikon Lucide + bungkus tiap kata ──
  // jadi <span class="tts-word"> supaya bisa di-highlight karaoke saat audio jalan.
  useEffect(() => {
    const enhance = () => {
      document.querySelectorAll<HTMLElement>(".article-body .linguo-tts").forEach(el => {
        if (el.dataset.enhanced) return;
        if (TANPA_SUARA.has(el.dataset.lang || "")) {
          const ikon = el.firstChild;
          if (ikon?.nodeType === Node.TEXT_NODE) ikon.textContent = (ikon.textContent || "").replace(/^\s*🔊\s*/, "");
          el.classList.remove("linguo-tts");
          el.removeAttribute("title");
          el.style.background = el.style.border = el.style.cursor = "";
          return;
        }
        const raw = (el.getAttribute("data-text") || el.textContent || "").replace(/^\s*🔊\s*/, "").trim();
        if (!raw) { el.dataset.enhanced = "1"; return; }
        if (!el.getAttribute("data-text")) el.setAttribute("data-text", raw);
        const frag = document.createDocumentFragment();
        const ico = document.createElement("span");
        ico.className = "tts-ico";
        ico.setAttribute("aria-hidden", "true");
        ico.innerHTML = VOLUME_ICON_SVG;
        frag.appendChild(ico);
        let wi = 0;
        // Pisah jadi token kata + spasi; spasi dipertahankan sbg text node.
        raw.split(/(\s+)/).forEach(tok => {
          if (tok === "") return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
          const w = document.createElement("span");
          w.className = "tts-word";
          w.setAttribute("data-wi", String(wi++));
          w.textContent = tok;
          frag.appendChild(w);
        });
        el.innerHTML = "";
        el.appendChild(frag);
        el.dataset.enhanced = "1";
      });
    };
    requestAnimationFrame(() => { requestAnimationFrame(enhance); });
  }, [post?.content]);

  // ── TTS click handler ─────────────────────────────────────────────────────
  useEffect(() => {
    // Audio realistis via Gemini 2.5 Flash TTS (/api/blog-tts). Hasil di-cache per teks
    // biar klik berulang ga nembak API lagi. Fallback ke Web Speech API kalau gagal.
    let currentAudio: HTMLAudioElement | null = null;
    let karaokeRaf = 0;
    const audioCache = new Map<string, string>(); // text → object URL (WAV)

    // ── Karaoke: highlight kata per kata sinkron dgn audio ──
    const getWords = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>(".tts-word"));
    const clearWords = (el: HTMLElement) =>
      el.querySelectorAll(".tts-word.active, .tts-word.done").forEach(w => w.classList.remove("active", "done"));
    const setWord = (words: HTMLElement[], idx: number) => {
      words.forEach((w, i) => {
        w.classList.toggle("done", i < idx);
        w.classList.toggle("active", i === idx);
      });
    };
    const stopKaraoke = () => { if (karaokeRaf) cancelAnimationFrame(karaokeRaf); karaokeRaf = 0; };

    // Gemini TTS tdk balikin timestamp, jadi durasi audio dibagi proporsional ke tiap
    // kata (bobot = jumlah huruf/angka). Cukup akurat utk efek karaoke.
    const runAudioKaraoke = (el: HTMLElement, audio: HTMLAudioElement) => {
      stopKaraoke();
      const words = getWords(el);
      if (!words.length) return;
      const weights = words.map(w => Math.max(1, (w.textContent || "").replace(/[^\p{L}\p{N}]/gu, "").length));
      const total = weights.reduce((a, b) => a + b, 0) || 1;
      const starts: number[] = [];
      let acc = 0;
      for (const wt of weights) { starts.push(acc / total); acc += wt; }
      const tick = () => {
        const d = audio.duration;
        if (d && isFinite(d) && d > 0) {
          const frac = Math.min(1, audio.currentTime / d);
          let idx = 0;
          for (let i = 0; i < starts.length; i++) { if (frac >= starts[i]) idx = i; else break; }
          setWord(words, idx);
        }
        if (!audio.paused && !audio.ended) karaokeRaf = requestAnimationFrame(tick);
      };
      karaokeRaf = requestAnimationFrame(tick);
    };

    const stopCurrent = () => {
      window.speechSynthesis.cancel();
      stopKaraoke();
      if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
      }
      document.querySelectorAll<HTMLElement>(".linguo-tts.speaking, .linguo-tts.loading").forEach(el => {
        el.classList.remove("speaking", "loading");
        clearWords(el);
      });
    };

    const speakFallback = (ttsEl: HTMLElement, text: string, lang: string) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langToLocale(lang);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      const voices = window.speechSynthesis.getVoices();
      const base = utterance.lang.split("-")[0].toLowerCase();
      const match = voices.find(v => v.lang.toLowerCase().replace("_", "-").startsWith(base));
      if (match) utterance.voice = match;
      else if (voices.length > 0) { // [blog-tts-azure-v1] ada daftar suara, tapi bahasa ini tidak ada
        ttsEl.classList.remove("speaking");
        showNoVoiceNote(ttsEl, lang);
        return;
      }
      // Web Speech kasih event boundary → sinkron kata akurat (bukan estimasi).
      const words = getWords(ttsEl);
      let cursor = 0;
      const offsets = words.map(w => {
        const t = w.textContent || "";
        const i = text.indexOf(t, cursor);
        const at = i >= 0 ? i : cursor;
        cursor = at + t.length;
        return at;
      });
      ttsEl.classList.add("speaking");
      utterance.onboundary = (ev) => {
        if (!words.length || ev.charIndex == null) return;
        let idx = 0;
        for (let i = 0; i < offsets.length; i++) { if (ev.charIndex >= offsets[i]) idx = i; else break; }
        setWord(words, idx);
      };
      const done = () => { ttsEl.classList.remove("speaking"); clearWords(ttsEl); };
      utterance.onend = done;
      utterance.onerror = done;
      window.speechSynthesis.speak(utterance);
    };

    const playUrl = (ttsEl: HTMLElement, url: string, text: string, lang: string) => {
      const audio = new Audio(url);
      currentAudio = audio;
      ttsEl.classList.add("speaking");
      const clear = () => {
        ttsEl.classList.remove("speaking");
        stopKaraoke();
        clearWords(ttsEl);
        if (currentAudio === audio) currentAudio = null;
      };
      audio.onended = clear;
      audio.onerror = () => {
        clear();
        speakFallback(ttsEl, text, lang); // file korup / browser ga bisa play → fallback
      };
      audio.play()
        .then(() => runAudioKaraoke(ttsEl, audio))
        .catch(() => {
          clear();
          speakFallback(ttsEl, text, lang);
        });
    };

    const handleTTSClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const ttsEl = target.closest(".linguo-tts") as HTMLElement | null;
      if (!ttsEl) return;

      e.stopPropagation();
      if (TANPA_SUARA.has(ttsEl.dataset.lang || "")) return;

      // Toggle: klik lagi saat speaking/loading → stop
      if (ttsEl.classList.contains("speaking") || ttsEl.classList.contains("loading")) {
        stopCurrent();
        return;
      }

      stopCurrent();

      const lang = ttsEl.getAttribute("data-lang") || "id";
      const voice = voiceRef.current;
      const text = (ttsEl.getAttribute("data-text") || ttsEl.innerText || "")
        .replace(/^🔊\s*/, "")
        .trim();
      if (!text) return;

      // Voice ikut jadi kunci cache: ganti speaker → audio digenerate ulang, bukan ambil yg lama.
      const cacheKey = `${voice}::${lang}::${text}`;
      const cached = audioCache.get(cacheKey);
      if (cached) {
        playUrl(ttsEl, cached, text, lang);
        return;
      }

      // Loading state (spinner) sementara nunggu Gemini generate audio
      ttsEl.classList.add("loading");
      try {
        const res = await fetch("/api/blog-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang, voice }),
        });
        if (!res.ok) throw new Error(`tts ${res.status}`);
        const j = await res.json();
        if (!j?.audioContent) throw new Error("no audio");

        // base64 WAV → Blob → object URL (cache utk klik berikutnya)
        const bin = atob(j.audioContent);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: j.mimeType || "audio/wav" }));
        audioCache.set(cacheKey, url);

        ttsEl.classList.remove("loading");
        playUrl(ttsEl, url, text, lang);
      } catch {
        ttsEl.classList.remove("loading");
        speakFallback(ttsEl, text, lang); // Gemini gagal → Web Speech API
      }
    };

    document.addEventListener("click", handleTTSClick);
    return () => {
      document.removeEventListener("click", handleTTSClick);
      stopCurrent();
      audioCache.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  // Gradients for cover fallback
  const gradients = [
    "from-violet-500 via-purple-500 to-fuchsia-500",
    "from-cyan-500 via-teal-500 to-emerald-500",
    "from-orange-400 via-rose-400 to-pink-500",
    "from-blue-500 via-indigo-500 to-violet-500",
    "from-emerald-400 via-cyan-400 to-blue-500",
    "from-amber-400 via-orange-400 to-red-400",
    "from-teal-400 via-cyan-500 to-blue-400",
    "from-pink-400 via-rose-400 to-red-400",
  ];
  const gradIdx = (post.slug || "").split("").reduce((a: number, c: string) => a + c.charCodeAt(0), 0) % gradients.length;
  const grad = gradients[gradIdx];

  const [fontSize, setFontSize] = useState<"s" | "m" | "l">("m");
  const [darkMode, setDarkMode] = useState(false);
  const [voice, setVoice] = useState<string>("Aoede");
  // Sinkronkan pilihan voice ke ref (dibaca handler TTS) + simpan preferensi pembaca.
  useEffect(() => {
    voiceRef.current = voice;
    try { localStorage.setItem("linguo_tts_voice", voice); } catch {}
  }, [voice]);
  // Restore voice pilihan dari kunjungan sebelumnya.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("linguo_tts_voice");
      if (saved && TTS_VOICES.some(v => v.id === saved)) setVoice(saved);
    } catch {}
  }, []);
  const fontClass = fontSize === "s" ? "text-size-s" : fontSize === "l" ? "text-size-l" : "";
  const LANG_NAMES: Record<string, string> = {
    belanda:'Belanda',dutch:'Belanda',
    korea:'Korea',korean:'Korea',hangul:'Korea',
    jepang:'Jepang',japanese:'Jepang',hiragana:'Jepang',katakana:'Jepang',
    prancis:'Prancis',french:'Prancis',
    jerman:'Jerman',german:'Jerman',
    spanyol:'Spanyol',spanish:'Spanyol',
    mandarin:'Mandarin',chinese:'Mandarin',cina:'Mandarin',
    arab:'Arab',arabic:'Arab',
    rusia:'Rusia',russian:'Rusia',
    italia:'Italia',italian:'Italia',
    portugis:'Portugis',portuguese:'Portugis',
    vietnam:'Vietnam',vietnamese:'Vietnam',
    inggris:'Inggris',english:'Inggris',ielts:'Inggris',toefl:'Inggris',
    thai:'Thai',swedia:'Swedia',polandia:'Polandia',
    hindi:'Hindi',turki:'Turki',finlandia:'Finlandia',georgia:'Georgia',ukraina:'Ukraina',
  };
  const _words = [
    ...(post.tags||[]).flatMap((t) => t.toLowerCase().replace(/[#_]/g,'').split(/[\s-]+/)),
    ...(post.slug||'').split('-'),
    ...(post.title||'').toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g,'')),
  ];
  const langName = _words.reduce((found, word) => found || LANG_NAMES[word] || '', '');
  // [funnel-naik-v1] CTA blog langsung ke /daftar/<bahasa> (pilih program), bukan
  // beranda berparameter — 319 sesi masuk lewat blog seminggu, 0 sampai /daftar.
  // Slug /daftar = nama Indonesia lowercase, kecuali Thai → thailand.
  const daftarHref = langName ? `/daftar/${langName === 'Thai' ? 'thailand' : langName.toLowerCase()}` : "/daftar";
  const minutes = readTime(post.content);

  return (
    <div className={`blog-page min-h-screen transition-colors duration-300 ${darkMode ? "blog-dark bg-[#0f172a]" : "bg-white"} ${fontClass}`}>
      <style dangerouslySetInnerHTML={{ __html: ARTICLE_CSS }} />

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-100 sticky top-[var(--promo-bar-h,0px)] z-50 backdrop-blur-xl bg-white/95">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center">
            <img src="/images/logo-color.png" alt="Linguo" width={644} height={228} className="h-8 sm:h-10 object-contain" onError={(e) => { (e.target as HTMLImageElement).src = "/images/logo-white.png"; (e.target as HTMLImageElement).className = "h-8 sm:h-10 object-contain brightness-0"; }} />
          </a>
          <div className="flex items-center gap-6">
            <a href="/" className="text-sm text-slate-500 hover:text-slate-900 transition-colors hidden sm:block font-medium">Home</a>
            <Link href="/blog" className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium">Blog</Link>
            <a href={daftarHref} className="bg-[#1A9E9E] text-white text-sm font-bold px-5 py-2 rounded-full hover:bg-[#178585] transition-colors">
              {langName ? `Daftar Bahasa ${langName} Sekarang` : "Daftar Sekarang"}
            </a>
          </div>
        </div>
      </nav>

      {/* Cover Image / Hero */}
      <div className={`relative w-full h-[320px] sm:h-[420px] lg:h-[480px] bg-gradient-to-br ${grad} overflow-hidden`}>
        {post.cover_image ? (
          <>
            {/* [seo-cwv-image-v1] Ini elemen LCP halaman artikel. Dulu <img>
                mentah: file asli seukuran unggahan admin dikirim apa adanya ke
                HP. `priority` menggantikan loading="eager" + fetchPriority. */}
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/40 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-transparent pointer-events-none" />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-white/20 text-[120px] sm:text-[160px] lg:text-[200px] font-black leading-none select-none">{langName?.[0] || "L"}</div>
            </div>
            <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute bottom-10 left-10 w-20 h-20 rounded-full bg-white/10" />
          </div>
        )}
        <div className="absolute top-6 left-6 z-10">
          <span className="bg-white/95 backdrop-blur-sm text-slate-700 text-xs font-semibold px-4 py-1.5 rounded-full shadow-lg">
            {post.category || "Artikel"}
          </span>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6">
        {/* Article Meta Card */}
        <div className="article-meta-card relative -mt-10 rounded-2xl shadow-sm border border-slate-100 bg-white px-6 sm:px-10 py-8 mb-8">
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map(tag => (
                <span key={tag} className="text-xs text-[#1A9E9E] bg-[#1A9E9E]/5 px-2.5 py-0.5 rounded-full font-semibold">#{tag}</span>
              ))}
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl lg:text-[2.5rem] font-extrabold leading-tight mb-6 tracking-tight">{post.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2.5">
              <Image src="/ling-ling-avatar.png" alt="Linguo Team" width={40} height={40} className="w-10 h-10 rounded-full object-cover shadow-sm" />
              <div>
                <div className="author-block-name font-semibold text-slate-900 text-sm">Linguo Team</div>
                <div className="text-xs text-slate-400">{formatDate(post.published_at)}</div>
              </div>
            </div>
            <span className="hidden sm:block text-slate-200">|</span>
            <span className="flex items-center gap-1 text-xs font-medium"><Clock className="w-3.5 h-3.5" /> {minutes} min read</span>
          </div>
        </div>



        {/* Reading Controls */}
        <div className={`sticky top-16 z-30 flex items-center justify-between gap-2 py-3 px-2 mb-6 border-b backdrop-blur-xl ${darkMode ? "border-slate-700 bg-[#0f172a]/95" : "border-slate-100 bg-white/95"}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className={`text-xs font-medium whitespace-nowrap hidden sm:inline ${darkMode ? "text-slate-500" : "text-slate-400"}`}>{minutes} min read</span>
            {/* Pilih suara pembaca (Gemini TTS) — berlaku untuk semua anotasi 🔊 di artikel */}
            <label
              title="Pilih suara pembaca (TTS)"
              className={`flex items-center gap-1 rounded-full pl-2 pr-1 py-1 border text-xs font-medium ${darkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"}`}
            >
              <Volume2 className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-slate-300" : "text-[#1A9E9E]"}`} />
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                aria-label="Pilih suara pembaca"
                className={`bg-transparent outline-none cursor-pointer ${darkMode ? "text-slate-200" : "text-slate-700"}`}
              >
                {TTS_VOICES.map((v) => (
                  <option key={v.id} value={v.id} className="text-slate-900">{v.label}</option>
                ))}
              </select>
            </label>
          </div>
          <ReadingControls fontSize={fontSize} setFontSize={setFontSize} darkMode={darkMode} setDarkMode={setDarkMode} />
        </div>

        {/* Reading Controls */}

        {/* Article Body */}
        <article className="article-body px-0 sm:px-4 mb-8">
          <div data-article-body dangerouslySetInnerHTML={{ __html: post.content }} />
        </article>

        {/* [funnel-naik-v2] CTA ringkas tepat di akhir isi artikel. CTA utama ada di paling
            bawah (sesudah komentar) dan hampir tak pernah terlihat: 30 hari s.d. 29 Okt 2026
            1.364 sesi masuk lewat blog, cuma 1 yang sampai /daftar dan 4 klik CTA. */}
        <div className={`mb-8 flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${darkMode ? "border-slate-700 bg-slate-800/60" : "border-[#1A9E9E]/20 bg-[#1A9E9E]/[0.05]"}`}>
          <div className="min-w-0">
            <p className={`text-sm font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
              {langName ? `Mau lancar Bahasa ${langName}, bukan cuma baca artikelnya?` : "Mau lancar berbahasa asing, bukan cuma baca artikelnya?"}
            </p>
            <p className={`mt-0.5 text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              Kelas live 1-on-1 atau grup, jadwal fleksibel. Lihat harga & pilih paket dalam 1 menit.
            </p>
          </div>
          <a
            href={daftarHref}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1A9E9E] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#178585]"
          >
            Lihat paket & harga →
          </a>
        </div>

        {/* Social Bar — Clap + Share */}
        <div className={`social-bar flex items-center justify-between py-5 px-1 mb-8 border-y ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
          <ClapButton postId={post.id} />
          <ShareButtons url={shareUrl} title={post.title} />
        </div>

        {/* Tags bottom */}
        {post.tags && post.tags.length > 0 && (
          <div className={`tag-bottom flex flex-wrap gap-2 pb-8 border-t pt-6 mb-8 ${darkMode ? "border-slate-700" : "border-slate-100"}`}>
            <span className="tags-label text-sm text-slate-400 mr-1 font-medium">Tags:</span>
            {post.tags.map(tag => (
              <span key={tag} className="tag-chip text-xs bg-slate-50 border border-slate-200 text-slate-500 px-3 py-1.5 rounded-full hover:border-[#1A9E9E]/30 hover:text-[#1A9E9E] transition-colors cursor-default font-medium">#{tag}</span>
            ))}
          </div>
        )}

        {/* Comments */}
        <CommentsSection postId={post.id} />

        {/* CTA — Enhanced */}
        <div className="mb-14">
          {/* Main CTA Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#1A9E9E] via-[#17918f] to-[#0e7070] rounded-2xl p-8 sm:p-10 text-white shadow-xl">
            {/* Decorative circles */}
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-56 h-56 rounded-full bg-white/5 pointer-events-none" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-3 py-1 text-xs font-semibold mb-4">
                <Target className="w-3.5 h-3.5" /> Kelas Private 1-on-1
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-3 tracking-tight leading-snug">
                {langName
                  ? <>Siap berbicara <span className="text-[#fbbf24]">Bahasa {langName}</span> dengan percaya diri?</>
                  : <>Siap belajar <span className="text-[#fbbf24]">bahasa baru</span> dari nol?</>
                }
              </h3>
              <p className="text-white/80 text-sm sm:text-base mb-6 max-w-lg leading-relaxed">
                Linguo menyediakan kelas private 1-on-1 dengan pengajar berpengalaman.
                Jadwal fleksibel, materi disesuaikan kebutuhan kamu — dari A1 sampai B2.
              </p>

              {/* Social proof row */}
              <div className="flex flex-wrap gap-4 mb-7 text-sm">
                <div className="flex items-center gap-1.5 text-white/70"><GraduationCap className="w-4 h-4" /> 200+ pelajar aktif</div>
                <div className="flex items-center gap-1.5 text-white/70"><Globe className="w-4 h-4" /> 60+ bahasa tersedia</div>
                <div className="flex items-center gap-1.5 text-white/70"><Star className="w-4 h-4" /> Jadwal fleksibel</div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={daftarHref}
                  className="inline-flex items-center justify-center gap-2 bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-900 font-bold px-8 py-3.5 rounded-full text-sm transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
                >
                  <Rocket className="w-4 h-4" /> {langName ? `Daftar Bahasa ${langName} Sekarang` : "Daftar Sekarang"}
                </a>
                <a
                  href={`https://wa.me/6282116859493?text=${encodeURIComponent(`Halo Min Ling! Saya lihat dari blog Linguo berjudul ${post.title}. Saya tertarik daftar kelas ${langName || "bahasa"}. Bisa info lebih lanjut?`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3.5 rounded-full text-sm transition-all border border-white/20 hover:border-white/30"
                >
                  <MessageCircle className="w-4 h-4" /> Konsultasi Gratis
                </a>
              </div>
            </div>
          </div>

          {/* Feature chips below CTA */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {[
              { Icon: CalendarDays, label: "Jadwal Fleksibel", sub: "Sesuaikan waktu kamu" },
              { Icon: BookOpen, label: "Materi Custom", sub: "Disesuaikan tujuanmu" },
              { Icon: GraduationCap, label: "Pengajar Berpengalaman", sub: "Terlatih & bersertifikat" },
              { Icon: MessageCircle, label: "Fokus Speaking", sub: "Langsung praktek" },
            ].map(f => (
              <div key={f.label} className={`feature-chip rounded-xl p-4 border text-center transition-colors ${darkMode ? "bg-[#1e293b] border-slate-700" : "bg-slate-50 border-slate-100 hover:border-[#1A9E9E]/20"}`}>
                <div className="flex justify-center mb-1.5"><f.Icon className="w-6 h-6 text-[#1A9E9E]" /></div>
                <div className={`chip-label text-xs font-semibold ${darkMode ? "text-slate-200" : "text-slate-800"}`}>{f.label}</div>
                <div className={`chip-sub text-[11px] mt-0.5 ${darkMode ? "text-slate-500" : "text-slate-400"}`}>{f.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Back to Blog */}
        <div className="text-center mb-10">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#1A9E9E] transition-colors font-medium">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Blog
          </Link>
        </div>

        {/* Related */}
        {relatedPosts.length > 0 && (
          <div className="mb-16">
            <h2 className="text-xl font-extrabold text-slate-900 mb-6 tracking-tight">Artikel Lainnya</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedPosts.map(p => <RelatedCard key={p.id} post={p} />)}
            </div>
          </div>
        )}
      </main>

      <ScrollToTop />
      {/* Footer */}
      <footer className="bg-[#1A9E9E] text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <h4 className="font-bold text-lg mb-4">Learn a Language</h4>
              <div className="space-y-2 text-sm text-white/80">
                {["English","French","Spanish","Portuguese","German","Japanese","Korean","Arabic","Hindi","Italian","Russian","Mandarin"].map(l => (
                  <a key={l} href={"/?lang=" + l.toLowerCase()} className="block hover:text-white transition-colors">Learn {l}</a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Level Option</h4>
              <div className="space-y-2 text-sm text-white/80 mb-6">
                {["Basic","Upper Basic","Intermediate","Advance"].map(l => <span key={l} className="block">{l}</span>)}
              </div>
              <h4 className="font-bold text-lg mb-4">Program</h4>
              <div className="space-y-2 text-sm text-white/80">
                {["Regular Class","Private Class","IELTS Class","TOEFL Class"].map(p => <span key={p} className="block">{p}</span>)}
              </div>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Teaching</h4>
              <a href="/jadi-pengajar" className="text-sm text-white/80 hover:text-white block mb-6">Become a Teacher</a>
              <p className="text-sm text-white/80 leading-relaxed mb-6">Happy Creative Hub, Jl. Cisitu Indah III No.2, Dago, Coblong, Bandung 40135</p>
              <h4 className="font-bold text-lg mb-4">Customer Service</h4>
              <div className="space-y-1.5 text-sm text-white/80">
                <p>WA : <a href={`https://wa.me/6282116859493?text=${encodeURIComponent(`Halo Min Ling! Saya lihat dari blog Linguo berjudul ${post.title}. Saya tertarik daftar kelas ${langName || "bahasa"}. Bisa info lebih lanjut?`)}`} className="hover:text-white">6282116859493</a></p>
                <p>Telepon : (022) 85942550</p>
                <p>Email : <a href="mailto:info@linguo.id" className="hover:text-white">info@linguo.id</a></p>
              </div>
            </div>
            <div className="flex flex-col items-start lg:items-end">
              <a href="/"><Image src="/images/logo-white.png" alt="Linguo" width={136} height={48} className="h-12 w-auto mb-4" /></a>
              <p className="text-sm text-white/60 mb-4">&copy; {new Date().getFullYear()} PT. Linguo Edu Indonesia</p>
              <div className="flex gap-3">
                {[{href:"https://facebook.com/linguo.id",l:"fb"},{href:"https://instagram.com/linguo.id",l:"ig"},{href:"https://threads.net/@linguo.id",l:"th"},{href:"https://linkedin.com/company/linguo-id",l:"in"},{href:"https://youtube.com/@linguoid",l:"yt"}].map(s => (
                  <a key={s.l} href={s.href} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-xs font-bold transition-colors">{s.l}</a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10"><div className="max-w-7xl mx-auto px-6 py-4 text-center text-xs text-white/40">Linguo.id — Everyone Can Be a Polyglot</div></div>
      </footer>
    </div>
  );
}
