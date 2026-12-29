import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  Copy,
  Check,
  Sparkles,
  CheckCircle2,
  XCircle,
  Palette,
  Type,
  Compass,
  ShieldAlert,
  Camera,
  Sun,
  Layout,
  X,
  FileText,
  Trash2,
  Edit3,
  Database,
  Upload,
  Server,
  Image as ImageIcon,
  Coffee,
  Cpu,
  Layers,
  ShoppingBag,
  Building2,
  Stethoscope,
  Users,
  Lock
} from 'lucide-react';

const STORAGE_KEY_BRANDS = 'narrativ_brand_hub_brands_v1';
const STORAGE_KEY_LOGO = 'narrativ_brand_hub_logo_v1';
const STORAGE_KEY_SUPABASE = 'narrativ_brand_hub_supabase_v1';
const STORAGE_KEY_AUTH = 'narrativ_brand_hub_auth_v1';

// Helper aman untuk membaca Environment Variables (Vite/Vercel + Preview fallback)
const getEnvVar = (key) => {
  try {
    if (key === 'VITE_SUPABASE_URL') {
      const viteUrl = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_URL;
      if (viteUrl) return viteUrl;
    }
    if (key === 'VITE_SUPABASE_ANON_KEY') {
      const viteKey = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_ANON_KEY;
      if (viteKey) return viteKey;
    }
    if (key === 'VITE_TEAM_PASSCODE') {
      const vitePass = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_TEAM_PASSCODE;
      if (vitePass) return vitePass;
    }
    if (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__[key]) {
      return window.__ENV__[key];
    }
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch {
    // Abaikan jika environment tidak tersedia
  }
  return '';
};

const ENV_SUPABASE_URL = getEnvVar('VITE_SUPABASE_URL');
const ENV_SUPABASE_ANON_KEY = getEnvVar('VITE_SUPABASE_ANON_KEY');
// Passcode default tim internal (bisa diubah kapan saja lewat Vercel Env Variable: VITE_TEAM_PASSCODE)
const TEAM_PASSCODE = (getEnvVar('VITE_TEAM_PASSCODE') || 'narrativ2026').trim();

// SQL Schema siap pakai untuk dicopy ke Supabase SQL Editor (Single-Table Cloud Sync)
const SUPABASE_SQL_SCHEMA = `-- Jalankan SQL ini di Supabase SQL Editor untuk mengaktifkan Cloud Sync 100% Real-time
CREATE TABLE IF NOT EXISTS public.brand_hub_state (
  id TEXT PRIMARY KEY,
  brands JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_logo TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Aktifkan RLS & izinkan baca/tulis publik untuk internal team hub
ALTER TABLE public.brand_hub_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read hub" ON public.brand_hub_state;
DROP POLICY IF EXISTS "Allow public insert hub" ON public.brand_hub_state;
DROP POLICY IF EXISTS "Allow public update hub" ON public.brand_hub_state;

CREATE POLICY "Allow public read hub" ON public.brand_hub_state FOR SELECT USING (true);
CREATE POLICY "Allow public insert hub" ON public.brand_hub_state FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update hub" ON public.brand_hub_state FOR UPDATE USING (true);`;

// 4 Sample Brand Realistis (Indonesian / Modern)
const INITIAL_BRANDS = [
  {
    id: 'kopi-senja',
    name: 'Kopi Senja',
    category: 'Warm F&B',
    tagline: 'Hangat, Editorial & Autentik',
    status: 'Active',
    archived: false,
    leadDesigner: 'Raka Pratama',
    lastUpdated: '29 Des 2026',
    iconName: 'coffee',
    logoText: 'KS',
    galleryImages: ['', '', '', ''],
    description:
      'Karakter visual yang merayakan proses seduh manual, tekstur alami kayu dan keramik, serta suasana sore hari yang intim dan tidak terburu-buru.',
    moodTags: ['Hangat', 'Editorial', 'Earthy', 'Analog Film'],
    visualDirection: {
      photography:
        'Gaya candid & documentary. Fokus pada tekstur biji sangrai, tangan barista asli, dan interaksi pelanggan yang natural.',
      lighting:
        'Natural golden hour & side-lighting hangat. Bayangan lembut dipertahankan untuk kedalaman suasana sore yang nyata.',
      composition:
        'Rule of thirds dengan negative space lega untuk tipografi editorial. Hindari objek terlalu simetris di tengah.'
    },
    targetAudience:
      'Pekerja kreatif & penikmat kopi usia 23–38 tahun di area urban yang menghargai kualitas seduh manual, estetika ruang hangat, dan momen santai.',
    clientDos: [
      'Gunakan tone warna hangat (earthy/terracotta) dan pencahayaan golden hour alami.',
      'Tampilkan proses manual brewing dan interaksi barista yang autentik.'
    ],
    antiAiRules: [
      'DILARANG menggunakan uap kopi yang terlalu tebal, spiral sempurna, atau terlihat seperti efek CGI/AI.',
      'Hindari pencahayaan terlalu glossy/HDR pada permukaan meja kayu dan cangkir keramik.',
      'Jangan menampilkan tangan barista tanpa tekstur kulit asli atau proporsi jari yang kaku.'
    ],
    colors: [
      { role: 'Primary', name: 'Espresso Roast', hex: '#3B2314' },
      { role: 'Secondary', name: 'Terracotta Clay', hex: '#B45B3E' },
      { role: 'Accent', name: 'Warm Cream', hex: '#F3E9DC' },
      { role: 'Neutral', name: 'Charcoal Paper', hex: '#262320' }
    ],
    typography: [
      {
        level: 'Primary Heading',
        font: 'Playfair Display / Serif',
        size: '36px — 48px',
        usage: 'Judul campaign, header menu utama, dan quote editorial.',
        sample: 'Diseduh Pelan, Dinikmati Dalam.',
        className: 'font-serif text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900'
      },
      {
        level: 'Body Font',
        font: 'Inter / Sans-Serif',
        size: '14px — 16px',
        usage: 'Deskripsi produk, caption media sosial, dan informasi outlet.',
        sample:
          'Setiap cangkir disangrai dalam batch kecil untuk menjaga karakter rasa alami tanpa tambahan perisa buatan.',
        className: 'font-sans text-sm leading-relaxed text-neutral-600'
      }
    ],
    dosAndDonts: [
      {
        id: 'ks-1',
        category: 'Photography',
        title: 'Pencahayaan & Tekstur Uap Kopi',
        doDesc:
          'Gunakan cahaya jendela alami dengan sedikit grain tipis seperti kamera analog 35mm dan uap tipis realistis.',
        doImageUrl: '',
        doVisualLabel: 'Warm Window Light + Grain',
        doVisualClass: 'bg-gradient-to-br from-amber-100 via-orange-50 to-stone-200 text-amber-900',
        dontDesc:
          'Hindari kontras HDR berlebihan dengan uap kopi berbentuk spiral sempurna yang terlihat sintetis khas AI.',
        dontImageUrl: '',
        dontVisualLabel: 'Over-processed AI Glow',
        dontVisualClass: 'bg-gradient-to-br from-orange-500 via-amber-400 to-cyan-700 text-white'
      },
      {
        id: 'ks-2',
        category: 'Typography',
        title: 'Pairing Serif & Sans-Serif',
        doDesc:
          'Judul besar memakai Serif editorial yang hangat, dipadukan dengan body text Sans-serif yang bersih.',
        doImageUrl: '',
        doVisualLabel: 'Aa Bb Cc — Editorial Serif',
        doVisualClass: 'bg-stone-100 text-stone-800 font-serif border border-stone-200',
        dontDesc:
          'Jangan menggunakan font script/kaligrafi rumit atau menambahkan efek bevel & drop shadow berat.',
        dontImageUrl: '',
        dontVisualLabel: 'Warped 3D / Heavy Shadow',
        dontVisualClass: 'bg-neutral-900 text-amber-300 font-bold tracking-widest'
      },
      {
        id: 'ks-3',
        category: 'Color',
        title: 'Palet Earthy vs Aksen Neon',
        doDesc:
          'Pertahankan dominasi krem, cokelat tua, dan terracotta dengan saturasi rendah hingga sedang.',
        doImageUrl: '',
        doVisualLabel: '#F3E9DC · #B45B3E · #3B2314',
        doVisualClass: 'bg-[#F3E9DC] text-[#3B2314] border border-amber-200',
        dontDesc:
          'Hindari latar hitam pekat (#000000) yang dipadukan dengan aksen neon tajam.',
        dontImageUrl: '',
        dontVisualLabel: '#000000 · #FF5500 · #00FFFF',
        dontVisualClass: 'bg-black text-cyan-400 border border-cyan-500/40'
      }
    ]
  },
  {
    id: 'nusatech',
    name: 'NusaTech',
    category: 'Modern SaaS',
    tagline: 'Modern, Presisi & Minimalis',
    status: 'Active',
    archived: false,
    leadDesigner: 'Dina Larasati',
    lastUpdated: '27 Des 2026',
    iconName: 'cpu',
    logoText: 'NT',
    galleryImages: ['', '', '', ''],
    description:
      'Visual teknologi B2B yang tenang, terpercaya, dan fokus pada kejelasan data. Mengutamakan grid presisi, white space luas, dan UI mockup autentik.',
    moodTags: ['Minimalis', 'Presisi', 'Clean UI', 'Trustworthy'],
    visualDirection: {
      photography:
        'Utamakan screenshot UI produk asli atau ilustrasi vektor sederhana. Foto tim harus natural di lingkungan kerja nyata.',
      lighting:
        'Cahaya studio merata (diffused), bersih, dan netral. Tanpa lens flare atau rim light biru/ungu dramatis.',
      composition:
        'Grid 12-kolom dengan alignment ketat dan banyak ruang kosong agar metrik utama langsung terbaca.'
    },
    targetAudience:
      'Founder, VP Operations, dan manajer finance di perusahaan berkembang (B2B) usia 28–45 tahun yang mengutamakan efisiensi dan kejelasan data.',
    clientDos: [
      'Tampilkan UI dashboard yang bersih, rapi, dan menggunakan data bahasa Indonesia realistis.',
      'Pertahankan white space yang lega dengan hierarki angka yang mudah dipindai.'
    ],
    antiAiRules: [
      'DILARANG menggunakan ilustrasi "robot AI", "otak bercahaya", atau jaringan partikel neon biru/ungu klise.',
      'Jangan memasukkan teks pseudo/acak (gibberish) di dalam mockup dashboard UI.',
      'Hindari foto orang kantor tersenyum kaku sambil menunjuk layar hologram kosong.'
    ],
    colors: [
      { role: 'Primary', name: 'Indigo Core', hex: '#4F46E5' },
      { role: 'Secondary', name: 'Slate Navy', hex: '#0F172A' },
      { role: 'Accent', name: 'Signal Teal', hex: '#0D9488' },
      { role: 'Neutral', name: 'Canvas Mist', hex: '#F8FAFC' }
    ],
    typography: [
      {
        level: 'Primary Heading',
        font: 'Plus Jakarta Sans / Inter',
        size: '32px — 44px',
        usage: 'Hero section landing page, judul fitur utama, dan slide pitch deck.',
        sample: 'Automasi Operasional Tanpa Rumit.',
        className: 'font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900'
      },
      {
        level: 'Body Font',
        font: 'Inter / Sans-Serif',
        size: '14px — 15px',
        usage: 'Teks UI dashboard, dokumentasi produk, dan body copy pemasaran.',
        sample:
          'Pantau arus kas, kelola persetujuan vendor, dan buat laporan bulanan otomatis dengan keamanan enterprise.',
        className: 'font-sans text-sm leading-relaxed text-neutral-600'
      }
    ],
    dosAndDonts: [
      {
        id: 'nt-1',
        category: 'Layout',
        title: 'Struktur Kartu & Kontras',
        doDesc:
          'Gunakan kartu putih rounded-3xl dengan border halus dan padding konsisten agar informasi mudah dipindai.',
        doImageUrl: '',
        doVisualLabel: 'Clean Card + Soft Shadow',
        doVisualClass: 'bg-white text-neutral-800 border border-neutral-200 shadow-xs',
        dontDesc:
          'Hindari menumpuk kartu glassmorphism tebal dengan bayangan neon warna-warni di atas latar gelap.',
        dontImageUrl: '',
        dontVisualLabel: 'Heavy Blur + Neon Glow',
        dontVisualClass: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-fuchsia-900 text-fuchsia-200'
      },
      {
        id: 'nt-2',
        category: 'Photography',
        title: 'Visual Produk vs Metafora Sci-Fi',
        doDesc:
          'Tampilkan komponen UI asli dengan angka, label, dan nama pengguna Indonesia yang realistis.',
        doImageUrl: '',
        doVisualLabel: 'Rp 128.450.000 — Lunas',
        doVisualClass: 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-mono',
        dontDesc:
          'Jangan gunakan gambar hologram tangan menyentuh cloud atau ilustrasi otak cyber AI generik.',
        dontImageUrl: '',
        dontVisualLabel: 'Generic Sci-Fi Hologram',
        dontVisualClass: 'bg-neutral-950 text-cyan-400 border border-cyan-500/50'
      }
    ]
  },
  {
    id: 'lumea-skin',
    name: 'Lumea Skin',
    category: 'Minimalist Beauty',
    tagline: 'Clean, Natural & Dewy',
    status: 'Draft',
    archived: false,
    leadDesigner: 'Nadia Kusuma',
    lastUpdated: '24 Des 2026',
    iconName: 'sparkles',
    logoText: 'LS',
    galleryImages: ['', '', '', ''],
    description:
      'Estetika skincare botani yang jujur, bersih, dan menenangkan. Merayakan tekstur kulit asli dengan palet sage, putih tulang, dan cahaya pagi hari.',
    moodTags: ['Clean', 'Botanical', 'Soft', 'Honest Skin'],
    visualDirection: {
      photography:
        'Close-up tekstur krim/serum yang nyata, botol kaca matte, dan potret kulit asli (pori-pori tetap terlihat alami).',
      lighting:
        'Cahaya pagi terang dan lembut (high-key natural lighting) dengan bayangan dedaunan tipis.',
      composition:
        'Simpel, lega, dan fokus pada 1-2 elemen utama per frame dengan ruang bernapas di sekitar kemasan.'
    },
    targetAudience:
      'Perempuan usia 20–35 tahun dengan kulit sensitif yang menyukai skincare minimalis, kandungan botani aman, dan visual yang jujur.',
    clientDos: [
      'Pertahankan tekstur kulit asli dan cahaya pagi yang lembut.',
      'Tonjolkan estetika bersih dengan elemen botani sederhana.'
    ],
    antiAiRules: [
      'DILARANG memuluskan tekstur kulit model hingga terlihat seperti plastik atau boneka lilin.',
      'Hindari cipratan air (water splash) yang terlalu dramatis dan terlihat seperti render 3D.',
      'Pastikan tulisan pada label botol produk tajam, terbaca jelas, dan bebas typo.'
    ],
    colors: [
      { role: 'Primary', name: 'Sage Botanical', hex: '#4A6B5D' },
      { role: 'Secondary', name: 'Oat Milk', hex: '#F4F1EA' },
      { role: 'Accent', name: 'Soft Blush', hex: '#E6CEC5' },
      { role: 'Neutral', name: 'Warm Stone', hex: '#4A4743' }
    ],
    typography: [
      {
        level: 'Primary Heading',
        font: 'Plus Jakarta Sans / Light Sans',
        size: '34px — 44px',
        usage: 'Headline kemasan, visual kampanye launch, dan judul blog skincare.',
        sample: 'Kulit Sehat, Tanpa Berlebihan.',
        className: 'font-sans text-2xl sm:text-3xl font-medium tracking-tight text-neutral-800'
      },
      {
        level: 'Body Font',
        font: 'Inter / Sans-Serif',
        size: '14px',
        usage: 'Penjelasan kandungan aktif, cara pakai, dan teks informasi kemasan.',
        sample:
          'Formula ringan yang mudah menyerap, aman untuk kulit sensitif, dan teruji secara dermatologis.',
        className: 'font-sans text-sm leading-relaxed text-neutral-600'
      }
    ],
    dosAndDonts: [
      {
        id: 'ls-1',
        category: 'Photography',
        title: 'Tekstur Kulit Asli vs Filter Plastik',
        doDesc:
          'Tampilkan warna dan tekstur kulit asli dengan pencahayaan daylight lembut agar produk terasa jujur.',
        doImageUrl: '',
        doVisualLabel: 'Soft Daylight & Real Texture',
        doVisualClass: 'bg-stone-100 text-stone-700 border border-stone-200',
        dontDesc:
          'Hindari filter smoothing/airbrush ekstrem yang menghilangkan karakter alami wajah.',
        dontImageUrl: '',
        dontVisualLabel: 'Plastic AI Beauty Filter',
        dontVisualClass: 'bg-pink-200 text-pink-800 border border-pink-300'
      },
      {
        id: 'ls-2',
        category: 'Layout',
        title: 'Kejelasan Area Logo & Kemasan',
        doDesc:
          'Berikan ruang kosong (clear space) yang cukup di sekeliling wordmark agar tetap terbaca elegan.',
        doImageUrl: '',
        doVisualLabel: 'LUMEA — Clean Wordmark',
        doVisualClass: 'bg-[#F4F1EA] text-[#4A6B5D] tracking-[0.25em] font-medium border border-emerald-200',
        dontDesc:
          'Jangan menumpuk logo langsung di atas tekstur air atau daun yang kontrasnya rendah.',
        dontImageUrl: '',
        dontVisualLabel: 'Low Contrast Overlay',
        dontVisualClass: 'bg-gradient-to-tr from-emerald-300 via-teal-200 to-lime-200 text-white/70'
      }
    ]
  },
  {
    id: 'sora-studio',
    name: 'Sora Studio',
    category: 'Creative Agency',
    tagline: 'Playful, Crisp & Human-Crafted',
    status: 'Review',
    archived: false,
    leadDesigner: 'Bima Wijaya',
    lastUpdated: '20 Des 2026',
    iconName: 'layers',
    logoText: 'SS',
    galleryImages: ['', '', '', ''],
    description:
      'Studio kreatif multidisiplin dengan sentuhan visual segar, kolase analog yang rapi, dan tipografi berkarakter kuat tanpa gimmick futuristik berlebihan.',
    moodTags: ['Fresh', 'Playful', 'Tactile', 'Bold Grid'],
    visualDirection: {
      photography:
        'Dokumentasi behind-the-scenes studio, sketsa tangan asli di kertas, dan hasil cetak fisik yang tajam.',
      lighting:
        'Daylight bersih dengan sedikit bayangan tegas (soft-hard balance) agar warna pastel tetap hidup namun tidak pucat.',
      composition:
        'Asimetris terukur dengan grid modular yang jelas, memadukan ruang kosong lega dan elemen aksen yang playful.'
    },
    targetAudience:
      'Brand lokal modern, startup kreatif, dan pelaku industri F&B/lifestyle yang mencari identitas visual segar dan berkarakter.',
    clientDos: [
      'Eksplorasi grid modular yang rapi dengan sentuhan aksen warna cerah yang terukur.',
      'Gunakan referensi tekstur fisik seperti kertas cetak dan sketsa tangan asli.'
    ],
    antiAiRules: [
      'DILARANG memakai tekstur kertas/kolase AI yang terlihat acak tanpa logika lipatan atau potongan nyata.',
      'Hindari karakter 3D clay/blob generik dengan warna pastel yang tidak memiliki konsep brand.',
      'Pastikan setiap mockup cetak (poster, buku, packaging) punya perspektif dan teks yang akurat.'
    ],
    colors: [
      { role: 'Primary', name: 'Sky Cobalt', hex: '#2563EB' },
      { role: 'Secondary', name: 'Mint Foam', hex: '#A7F3D0' },
      { role: 'Accent', name: 'Sunburst', hex: '#FACC15' },
      { role: 'Neutral', name: 'Ink Black', hex: '#111827' }
    ],
    typography: [
      {
        level: 'Primary Heading',
        font: 'Plus Jakarta Sans / Bold',
        size: '38px — 52px',
        usage: 'Display headline website, poster pameran, dan judul case study.',
        sample: 'Ide Berani, Eksekusi Rapi.',
        className: 'font-sans text-2xl sm:text-3xl font-black tracking-tight text-neutral-900'
      },
      {
        level: 'Body Font',
        font: 'Inter / Sans-Serif',
        size: '14px — 15px',
        usage: 'Narasi project, caption portofolio, dan presentasi klien.',
        sample:
          'Kami merancang identitas visual, kampanye digital, dan pengalaman ruang yang terasa dekat dan autentik.',
        className: 'font-sans text-sm leading-relaxed text-neutral-600'
      }
    ],
    dosAndDonts: [
      {
        id: 'ss-1',
        category: 'Layout',
        title: 'Grid Modular & White Space',
        doDesc:
          'Susun portofolio dalam kartu rounded dengan spacing lega agar karya klien jadi bintang utama.',
        doImageUrl: '',
        doVisualLabel: 'Clean Modular Bento Grid',
        doVisualClass: 'bg-sky-50 text-sky-900 border border-sky-200',
        dontDesc:
          'Hindari menumpuk stiker, gradien, dan bentuk 3D mengambang di setiap sudut halaman.',
        dontImageUrl: '',
        dontVisualLabel: 'Cluttered AI Stickers',
        dontVisualClass: 'bg-gradient-to-br from-fuchsia-500 via-yellow-400 to-blue-600 text-white'
      }
    ]
  }
];

const CATEGORIES = ['All', 'Photography', 'Typography', 'Layout', 'Color'];

// Pilihan icon berdasarkan tipe brand
const BRAND_ICON_OPTIONS = [
  { id: 'fmcg', label: 'FMCG' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'corporate', label: 'Corporate' },
  { id: 'fnb', label: 'F&B' },
  { id: 'technology', label: 'Technology' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'medic', label: 'Medic' }
];

// Helper render minimal Lucide icon per tipe brand
function BrandIcon({ name, className = 'w-4 h-4' }) {
  switch (name) {
    case 'fmcg':
      return <ShoppingBag className={className} />;
    case 'beauty':
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'corporate':
      return <Building2 className={className} />;
    case 'fnb':
    case 'coffee':
      return <Coffee className={className} />;
    case 'technology':
    case 'cpu':
      return <Cpu className={className} />;
    case 'medic':
      return <Stethoscope className={className} />;
    case 'lifestyle':
    case 'layers':
    case 'sun':
    default:
      return <Sun className={className} />;
  }
}

// Komponen Logo NARRATIV (SVG Wordmark tajam + opsi hover untuk upload logo custom)
function NarrativLogo({ customLogo, onUploadLogo }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => onUploadLogo(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="relative group inline-flex items-center">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        title="Klik untuk upload/ganti logo Narrativ"
        className="flex items-center gap-2 rounded-xl px-1 py-1 -ml-1 transition-colors hover:bg-black/5 focus:outline-none"
      >
        {customLogo ? (
          <img
            src={customLogo}
            alt="Narrativ Logo"
            className="h-5 w-auto max-w-[140px] object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 180 28"
            className="h-4.5 w-auto text-[#111111]"
            fill="currentColor"
            aria-label="NARRATIV"
          >
            <text
              x="0"
              y="22"
              fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
              fontWeight="900"
              fontSize="24"
              letterSpacing="0.14em"
            >
              NARRATIV
            </text>
          </svg>
        )}
        <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-900 text-white whitespace-nowrap">
          <Upload className="w-2.5 h-2.5" /> Logo
        </span>
      </button>
    </div>
  );
}

export default function App() {
  // State autentikasi passcode internal tim
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_AUTH) === TEAM_PASSCODE;
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const handleUnlock = (e) => {
    e.preventDefault();
    if (passcodeInput.trim() === TEAM_PASSCODE) {
      try {
        localStorage.setItem(STORAGE_KEY_AUTH, TEAM_PASSCODE);
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }
      setIsUnlocked(true);
      setPasscodeError('');
      setPasscodeInput('');
    } else {
      setPasscodeError('Passcode salah. Silakan coba lagi.');
    }
  };

  // State daftar brand (load dari localStorage atau data awal)
  const [brands, setBrands] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BRANDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    return INITIAL_BRANDS;
  });

  // State logo custom Narrativ
  const [customLogo, setCustomLogo] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LOGO) || '';
    } catch {
      return '';
    }
  });

  // State Supabase config (prioritas dari Environment Variables Vercel, lalu localStorage)
  const [supabaseConfig, setSupabaseConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SUPABASE);
      const parsed = saved ? JSON.parse(saved) : { url: '', anonKey: '' };
      return {
        url: parsed.url || ENV_SUPABASE_URL,
        anonKey: parsed.anonKey || ENV_SUPABASE_ANON_KEY
      };
    } catch {
      return { url: ENV_SUPABASE_URL, anonKey: ENV_SUPABASE_ANON_KEY };
    }
  });

  // Konfigurasi REST endpoint Supabase (auto-bersihkan /rest/v1 jika ikut ter-paste)
  const supabaseEndpoint = useMemo(() => {
    const rawUrl = (supabaseConfig.url || ENV_SUPABASE_URL).trim();
    const url = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
    const key = (supabaseConfig.anonKey || ENV_SUPABASE_ANON_KEY).trim();
    if (!url || !key) return null;
    return { url, key };
  }, [supabaseConfig.url, supabaseConfig.anonKey]);

  const [cloudStatus, setCloudStatus] = useState('local'); // 'local' | 'syncing' | 'synced' | 'error'
  const [cloudErrorMsg, setCloudErrorMsg] = useState('');
  const isHydratedFromCloud = useRef(false);

  // Navigasi Sidebar: "Brands" vs "Archive"
  // State brand aktif & tab
  const [activeBrandId, setActiveBrandId] = useState(() => brands[0]?.id || null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'dosdonts' | 'colortype'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isEditing, setIsEditing] = useState(false);

  // Dismiss state untuk kartu Supabase di kiri bawah
  const [showPromoCard, setShowPromoCard] = useState(true);

  // Modal Supabase & Toast
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [toast, setToast] = useState(null);

  // Inject Google Font: DM Sans
  useEffect(() => {
    const id = 'google-font-dm-sans';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2600);
  };

  // Persistensi otomatis ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BRANDS, JSON.stringify(brands));
    } catch {
      // Abaikan jika melebihi kuota
    }
  }, [brands]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SUPABASE, JSON.stringify(supabaseConfig));
    } catch {
      // Abaikan
    }
  }, [supabaseConfig]);

  useEffect(() => {
    try {
      if (customLogo) localStorage.setItem(STORAGE_KEY_LOGO, customLogo);
    } catch {
      // Abaikan
    }
  }, [customLogo]);

  // Daftar brand aktif
  const visibleBrands = brands;

  const activeBrand = useMemo(() => {
    if (!activeBrandId) return null;
    return brands.find((b) => b.id === activeBrandId) || null;
  }, [brands, activeBrandId]);

  const filteredRules = useMemo(() => {
    if (!activeBrand) return [];
    if (categoryFilter === 'All') return activeBrand.dosAndDonts;
    return activeBrand.dosAndDonts.filter((r) => r.category === categoryFilter);
  }, [activeBrand, categoryFilter]);

  const isSupabaseConfigured = Boolean(
    (supabaseConfig.url || ENV_SUPABASE_URL).trim() &&
      (supabaseConfig.anonKey || ENV_SUPABASE_ANON_KEY).trim()
  );

  // 1. Muat data awal dari Supabase REST API saat aplikasi dibuka di browser/device mana pun
  useEffect(() => {
    if (!supabaseEndpoint) {
      setCloudStatus('local');
      return;
    }

    let cancelled = false;
    const loadFromCloud = async () => {
      setCloudStatus('syncing');
      try {
        const res = await fetch(
          `${supabaseEndpoint.url}/rest/v1/brand_hub_state?id=eq.main&select=*`,
          {
            method: 'GET',
            headers: {
              apikey: supabaseEndpoint.key,
              Authorization: `Bearer ${supabaseEndpoint.key}`
            }
          }
        );
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} ${errText}`);
        }
        const rows = await res.json();
        const data = Array.isArray(rows) ? rows[0] : null;

        if (!cancelled) {
          if (data && Array.isArray(data.brands) && data.brands.length > 0) {
            setBrands(data.brands);
            setActiveBrandId((prev) =>
              data.brands.some((b) => b.id === prev) ? prev : data.brands[0].id
            );
            if (data.custom_logo) setCustomLogo(data.custom_logo);
          } else {
            // Jika tabel di Supabase masih kosong, unggah data awal
            const postRes = await fetch(`${supabaseEndpoint.url}/rest/v1/brand_hub_state`, {
              method: 'POST',
              headers: {
                apikey: supabaseEndpoint.key,
                Authorization: `Bearer ${supabaseEndpoint.key}`,
                'Content-Type': 'application/json',
                Prefer: 'resolution=merge-duplicates'
              },
              body: JSON.stringify({
                id: 'main',
                brands,
                custom_logo: customLogo,
                updated_at: new Date().toISOString()
              })
            });
            if (!postRes.ok) {
              const errText = await postRes.text().catch(() => '');
              throw new Error(`HTTP ${postRes.status} ${errText}`);
            }
          }
          isHydratedFromCloud.current = true;
          setCloudErrorMsg('');
          setCloudStatus('synced');
        }
      } catch (err) {
        if (!cancelled) {
          setCloudErrorMsg(err?.message || 'Gagal terhubung ke Supabase');
          setCloudStatus('error');
        }
      }
    };

    loadFromCloud();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseEndpoint]);

  // 2. Simpan otomatis setiap perubahan ke Supabase REST API (debounce 800ms)
  useEffect(() => {
    if (!supabaseEndpoint || !isHydratedFromCloud.current) return;

    const timer = setTimeout(async () => {
      setCloudStatus('syncing');
      try {
        const res = await fetch(`${supabaseEndpoint.url}/rest/v1/brand_hub_state`, {
          method: 'POST',
          headers: {
            apikey: supabaseEndpoint.key,
            Authorization: `Bearer ${supabaseEndpoint.key}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates'
          },
          body: JSON.stringify({
            id: 'main',
            brands,
            custom_logo: customLogo,
            updated_at: new Date().toISOString()
          })
        });
        if (!res.ok) throw new Error('Failed to save to Supabase');
        setCloudStatus('synced');
      } catch {
        setCloudStatus('error');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [brands, customLogo, supabaseEndpoint]);

  // Helper manual: Paksa kirim semua data lokal saat ini ke Supabase Cloud
  const forcePushToCloud = async () => {
    if (!supabaseEndpoint) {
      showToast('URL & Key Supabase belum terisi!');
      return;
    }
    setCloudStatus('syncing');
    try {
      const res = await fetch(`${supabaseEndpoint.url}/rest/v1/brand_hub_state`, {
        method: 'POST',
        headers: {
          apikey: supabaseEndpoint.key,
          Authorization: `Bearer ${supabaseEndpoint.key}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          id: 'main',
          brands,
          custom_logo: customLogo,
          updated_at: new Date().toISOString()
        })
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status} ${errText}`);
      }
      isHydratedFromCloud.current = true;
      setCloudErrorMsg('');
      setCloudStatus('synced');
      showToast('Semua data berhasil dikirim ke Cloud! Silakan refresh browser lain.');
    } catch (err) {
      setCloudErrorMsg(err?.message || 'Gagal mengirim ke Cloud');
      setCloudStatus('error');
      showToast('Gagal kirim ke Cloud — cek pesan error di modal Setup.');
    }
  };

  // Helper untuk mengedit field utama brand aktif (Nama, Status, Deskripsi, Lead Designer, dll.)
  const updateActiveBrand = (patch) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => (b.id === activeBrand.id ? { ...b, ...patch } : b))
    );
  };

  const updateVisualDirection = (field, value) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id
          ? { ...b, visualDirection: { ...b.visualDirection, [field]: value } }
          : b
      )
    );
  };

  const updateAntiAiRule = (idx, value) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        const next = [...(b.antiAiRules || [])];
        next[idx] = value;
        return { ...b, antiAiRules: next };
      })
    );
  };

  const addAntiAiRule = () => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id
          ? { ...b, antiAiRules: [...(b.antiAiRules || []), 'Tulis hal yang tidak disuka client...'] }
          : b
      )
    );
  };

  const removeAntiAiRule = (idx) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        return { ...b, antiAiRules: (b.antiAiRules || []).filter((_, i) => i !== idx) };
      })
    );
  };

  // Helper CRUD untuk Client Do's (Yang Disuka Client)
  const updateClientDo = (idx, value) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        const next = [...(b.clientDos || [])];
        next[idx] = value;
        return { ...b, clientDos: next };
      })
    );
  };

  const addClientDo = () => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id
          ? { ...b, clientDos: [...(b.clientDos || []), 'Tulis hal yang disuka client...'] }
          : b
      )
    );
  };

  const removeClientDo = (idx) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        return { ...b, clientDos: (b.clientDos || []).filter((_, i) => i !== idx) };
      })
    );
  };

  // Upload / Ganti 4 gambar referensi square pada Brand Info
  const handleGalleryImageUpload = (file, index) => {
    if (!file || !file.type.startsWith('image/') || !activeBrand) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBrands((prev) =>
        prev.map((b) => {
          if (b.id !== activeBrand.id) return b;
          const next = Array.isArray(b.galleryImages)
            ? [...b.galleryImages]
            : ['', '', '', ''];
          while (next.length < 4) next.push('');
          next[index] = ev.target.result;
          return { ...b, galleryImages: next };
        })
      );
      showToast(`Gambar referensi #${index + 1} berhasil diperbarui!`);
    };
    reader.readAsDataURL(file);
  };

  // Inline CRUD Do's & Don'ts (terpisah untuk list DO dan list DON'T)
  const addInlineDoItem = () => {
    if (!activeBrand) return;
    const newRule = {
      id: `do-${Date.now()}`,
      category: categoryFilter === 'All' ? 'Photography' : categoryFilter,
      title: '',
      doDesc: 'Tulis aturan DO baru di sini...',
      dontDesc: ''
    };
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id ? { ...b, dosAndDonts: [...b.dosAndDonts, newRule] } : b
      )
    );
    showToast('Item DO baru ditambahkan.');
  };

  const addInlineDontItem = () => {
    if (!activeBrand) return;
    const newRule = {
      id: `dont-${Date.now()}`,
      category: categoryFilter === 'All' ? 'Photography' : categoryFilter,
      title: '',
      doDesc: '',
      dontDesc: "Tulis aturan DON'T baru di sini..."
    };
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id ? { ...b, dosAndDonts: [...b.dosAndDonts, newRule] } : b
      )
    );
    showToast("Item DON'T baru ditambahkan.");
  };

  const updateRule = (ruleId, patch) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id
          ? {
              ...b,
              dosAndDonts: b.dosAndDonts.map((r) => (r.id === ruleId ? { ...r, ...patch } : r))
            }
          : b
      )
    );
  };

  const deleteRule = (ruleId) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id
          ? { ...b, dosAndDonts: b.dosAndDonts.filter((r) => r.id !== ruleId) }
          : b
      )
    );
    showToast('Aturan dihapus.');
  };

  const handleRuleImageUpload = (file, ruleId, field) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      updateRule(ruleId, { [field]: e.target.result });
      showToast('Gambar referensi diunggah.');
    };
    reader.readAsDataURL(file);
  };

  // Inline CRUD Color Palette
  const updateColor = (idx, patch) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        const nextColors = (b.colors || []).map((c, i) => (i === idx ? { ...c, ...patch } : c));
        return { ...b, colors: nextColors };
      })
    );
  };

  const addInlineColor = () => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) =>
        b.id === activeBrand.id
          ? {
              ...b,
              colors: [...(b.colors || []), { role: 'Accent', name: 'New Color', hex: '#6366F1' }]
            }
          : b
      )
    );
    showToast('Warna baru ditambahkan.');
  };

  const removeColor = (idx) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        return { ...b, colors: (b.colors || []).filter((_, i) => i !== idx) };
      })
    );
  };

  // Inline CRUD Typography
  const updateTypography = (idx, patch) => {
    if (!activeBrand) return;
    setBrands((prev) =>
      prev.map((b) => {
        if (b.id !== activeBrand.id) return b;
        const nextType = (b.typography || []).map((t, i) => (i === idx ? { ...t, ...patch } : t));
        return { ...b, typography: nextType };
      })
    );
  };

  // Inline tambah Brand baru langsung dari sidebar & masuk Edit Mode
  const handleCreateNewBrand = () => {
    const newBrand = {
      id: `brand-${Date.now()}`,
      name: 'Brand Baru',
      category: 'Lifestyle',
      tagline: 'Tulis tagline karakter visual di sini',
      status: 'Draft',
      archived: false,
      leadDesigner: 'Team Narrativ',
      lastUpdated: 'Hari ini',
      iconName: 'sparkles',
      logoText: 'NB',
      description: 'Jelaskan mood, tone, dan arah visual utama brand ini.',
      moodTags: ['Clean', 'Modern'],
      visualDirection: {
        photography: 'Gunakan foto autentik dengan tekstur nyata.',
        lighting: 'Pencahayaan natural dan konsisten.',
        composition: 'Negative space lega untuk tipografi.'
      },
      targetAudience: 'Tuliskan profil target audience utama brand ini (usia, minat, gaya hidup).',
      clientDos: [
        'Tulis gaya visual atau elemen yang disukai client.'
      ],
      antiAiRules: [
        'Hindari pencahayaan neon oversaturated dan tekstur kulit terlalu plastik khas AI.'
      ],
      colors: [
        { role: 'Primary', name: 'Primary', hex: '#111111' },
        { role: 'Secondary', name: 'Secondary', hex: '#F4F4F2' },
        { role: 'Accent', name: 'Accent', hex: '#34A853' },
        { role: 'Neutral', name: 'Muted Gray', hex: '#6B7280' }
      ],
      typography: [
        {
          level: 'Primary Heading',
          font: 'Inter / Plus Jakarta Sans',
          size: '32px — 42px',
          usage: 'Judul utama dan headline kampanye.',
          sample: 'Judul Utama Brand Baru.',
          className: 'font-sans text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900'
        }
      ],
      dosAndDonts: []
    };
    setBrands((prev) => [...prev, newBrand]);
    setActiveBrandId(newBrand.id);
    setActiveTab('overview');
    setIsEditing(true);
    showToast('Brand baru ditambahkan — silakan langsung edit di kanan!');
  };

  // Hapus Brand secara permanen dari state & localStorage
  const handleConfirmDeleteBrand = () => {
    if (!brandToDelete) return;
    const updatedBrands = brands.filter((b) => b.id !== brandToDelete.id);
    setBrands(updatedBrands);
    if (activeBrandId === brandToDelete.id) {
      setActiveBrandId(updatedBrands[0]?.id || null);
      setIsEditing(false);
    }
    showToast(`Brand "${brandToDelete.name}" berhasil dihapus.`);
    setBrandToDelete(null);
  };

  // Helper copy ke clipboard
  const copyToClipboard = async (text, msg) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (msg) showToast(msg);
  };

  // Export Brief ke Markdown
  const handleExportBrief = () => {
    if (!activeBrand) return;
    let md = `# Brand Visual Guideline — ${activeBrand.name}\n`;
    md += `> ${activeBrand.tagline} | Kategori: ${activeBrand.category} | Status: ${activeBrand.status}\n\n`;
    md += `## 1. Visual Mood & Description\n${activeBrand.description}\n\n`;
    md += `## 2. Visual Direction\n`;
    md += `- **Photography:** ${activeBrand.visualDirection?.photography || '-'}\n`;
    md += `- **Lighting:** ${activeBrand.visualDirection?.lighting || '-'}\n`;
    md += `- **Composition:** ${activeBrand.visualDirection?.composition || '-'}\n\n`;
    md += `## 3. Anti-AI Slop Rules\n`;
    (activeBrand.antiAiRules || []).forEach((rule) => {
      md += `- ${rule}\n`;
    });
    md += `\n## 4. Do's & Don'ts Visual\n`;
    (activeBrand.dosAndDonts || []).forEach((item) => {
      md += `\n### [${item.category}] ${item.title}\n`;
      md += `- **DO:** ${item.doDesc}\n`;
      md += `- **DON'T:** ${item.dontDesc}\n`;
    });
    md += `\n## 5. Color Palette\n`;
    (activeBrand.colors || []).forEach((c) => {
      md += `- **${c.role} (${c.name}):** \`${c.hex}\`\n`;
    });
    copyToClipboard(md, `Brief "${activeBrand.name}" disalin (Markdown)!`);
  };

  // Tampilkan layar kunci passcode jika belum diverifikasi
  if (!isUnlocked) {
    return (
      <div
        className="min-h-screen bg-[#F5F5F3] text-[#111111] flex items-center justify-center p-4"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <div className="w-full max-w-sm bg-white rounded-[32px] p-8 border border-black/[0.06] shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#E9FF45] text-[#111111] flex items-center justify-center mb-1">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#111111]">
              Narrativ Internal Hub
            </h1>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Masukkan passcode tim internal untuk mengakses Brand Visual Guideline.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            <div>
              <input
                type="password"
                autoFocus
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  if (passcodeError) setPasscodeError('');
                }}
                placeholder="Masukkan passcode..."
                className="w-full px-4 py-3 rounded-2xl bg-[#F5F5F3] border border-black/10 text-sm text-center font-medium tracking-widest focus:outline-none focus:bg-white focus:border-neutral-400 transition-all"
              />
              {passcodeError && (
                <p className="text-[11px] font-medium text-rose-600 text-center mt-2">
                  {passcodeError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#111111] hover:bg-neutral-800 text-white text-xs font-semibold shadow-sm transition-all"
            >
              Masuk ke Brand Hub
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F5F5F3] text-[#111111] flex selection:bg-[#111111] selection:text-white overflow-x-auto"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* ALWAYS-VISIBLE LEFT SIDEBAR (Narrower 238px, no truncation) */}
      <aside className="w-[238px] min-w-[238px] shrink-0 min-h-screen bg-[#F5F5F3] flex flex-col px-3.5 pt-6 pb-5 sticky top-0 h-screen">
        {/* 1. Top Brand Wordmark */}
        <div className="mb-10 px-1 pt-1">
          <NarrativLogo
            customLogo={customLogo}
            onUploadLogo={(dataUrl) => {
              setCustomLogo(dataUrl);
              showToast('Logo Narrativ berhasil diperbarui!');
            }}
          />
          <p className="text-[11px] font-medium text-neutral-500 mt-1.5 leading-snug">
            Narrativ Internal Brand Visual Guideline
          </p>
        </div>

        {/* 2. Sidebar heading */}
        <div className="px-1 mb-5">
          <h2 className="text-[21px] font-semibold tracking-tight text-[#111111]">
            Brands
          </h2>
        </div>

        {/* 3. Stacked vertical pill navigation list */}
        <nav className="flex-1 overflow-y-auto space-y-2 pr-0.5">
          {visibleBrands.map((brand) => {
            const isSelected = activeBrand?.id === brand.id;
            if (isSelected) {
              return (
                <div key={brand.id} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveBrandId(brand.id);
                      setCategoryFilter('All');
                    }}
                    className="flex-1 min-w-0 flex items-center gap-2 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] rounded-full py-2 px-3 text-left transition-all"
                  >
                    <BrandIcon
                      name={brand.iconName}
                      className="w-3.5 h-3.5 text-[#111111] shrink-0"
                    />
                    <span className="text-[13px] font-medium text-[#111111] whitespace-nowrap truncate">
                      {brand.name}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandToDelete(brand)}
                    title={`Hapus brand ${brand.name}`}
                    className="w-7 h-7 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-center text-neutral-400 hover:text-rose-600 hover:bg-rose-50 shrink-0 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            }

            return (
              <div key={brand.id} className="group flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBrandId(brand.id);
                    setCategoryFilter('All');
                  }}
                  className="flex-1 min-w-0 flex items-center gap-2 bg-black/[0.03] hover:bg-black/[0.06] rounded-full py-2 px-3 text-left transition-all"
                >
                  <BrandIcon
                    name={brand.iconName}
                    className="w-3.5 h-3.5 text-neutral-500 shrink-0"
                  />
                  <span className="text-[13px] font-normal text-neutral-700 whitespace-nowrap truncate">
                    {brand.name}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBrandToDelete(brand);
                  }}
                  title={`Hapus brand ${brand.name}`}
                  className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-full bg-black/[0.03] hover:bg-rose-50 flex items-center justify-center text-neutral-400 hover:text-rose-600 shrink-0 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {visibleBrands.length === 0 && (
            <div className="py-5 px-3 rounded-2xl bg-black/[0.02] text-center text-xs text-neutral-400">
              Belum ada brand.
            </div>
          )}

          {/* Compact "+ Add Brand" pill button */}
          <button
            type="button"
            onClick={handleCreateNewBrand}
            className="w-full mt-2 flex items-center justify-center gap-1.5 border border-dashed border-black/15 rounded-full py-2 px-3 text-[13px] text-neutral-500 hover:bg-white hover:text-[#111111] transition-all whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            Add Brand
          </button>
        </nav>

        {/* 4. Bottom Pinned Supabase Card */}
        {showPromoCard && (
          <div className="mt-4 bg-white/70 rounded-3xl p-3.5 border border-black/[0.04] shrink-0">
            <div className="flex items-start justify-between mb-2.5">
              <span className="bg-[#E9FF45] text-[#111111] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                Supabase
              </span>
              <button
                type="button"
                onClick={() => setShowPromoCard(false)}
                className="w-5 h-5 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-neutral-400 hover:text-neutral-700 transition-colors"
                title="Tutup kartu"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <h4 className="text-[12.5px] font-bold text-[#111111] leading-snug">
              Cloud Sync Ready
            </h4>
            <p className="text-[11px] text-neutral-500 mt-0.5 leading-relaxed">
              Hubungkan database tim gratis.
            </p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-[10px] font-medium text-neutral-400">
                {cloudStatus === 'synced'
                  ? '● Cloud Synced'
                  : cloudStatus === 'syncing'
                  ? '◌ Syncing...'
                  : cloudStatus === 'error'
                  ? '● Check SQL Setup'
                  : isSupabaseConfigured
                  ? 'Connecting...'
                  : 'Local mode'}
              </span>
              <button
                type="button"
                onClick={() => setShowSupabaseModal(true)}
                className="bg-white rounded-full px-3.5 py-1 text-[11px] font-semibold shadow-sm border border-black/5 hover:bg-neutral-50 transition-colors"
              >
                Setup
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN RIGHT WORKSPACE */}
      <main className="flex-1 min-w-[640px] px-7 lg:px-10 py-7 space-y-5">
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            {activeBrand ? (
              isEditing ? (
                <input
                  type="text"
                  value={activeBrand.name}
                  onChange={(e) => updateActiveBrand({ name: e.target.value })}
                  className="text-4xl sm:text-5xl font-normal tracking-tight text-[#111111] bg-white rounded-2xl px-3 py-1 border border-black/10 focus:outline-none focus:border-neutral-400"
                />
              ) : (
                <h1 className="text-4xl sm:text-5xl font-normal tracking-tight text-[#111111]">
                  {activeBrand.name}
                </h1>
              )
            ) : (
              <h1 className="text-4xl sm:text-5xl font-normal tracking-tight text-neutral-400">
                Pilih brand di sebelah kiri
              </h1>
            )}
          </div>

          {/* Right Action Pills */}
          {activeBrand && (
            <div className="flex items-center gap-2 shrink-0 pt-2">
              <button
                type="button"
                onClick={handleExportBrief}
                className="px-4 py-2 rounded-full bg-white border border-black/5 hover:bg-neutral-50 text-[#111111] text-xs font-semibold flex items-center gap-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all"
              >
                <FileText className="w-3.5 h-3.5 text-neutral-500" />
                Export Brief
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(!isEditing);
                  showToast(
                    !isEditing
                      ? 'Mode Edit aktif — klik langsung teks di kartu untuk mengedit.'
                      : 'Semua perubahan tersimpan otomatis!'
                  );
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isEditing
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'bg-white border border-black/5 text-[#111111] hover:bg-neutral-100 shadow-[0_1px_3px_rgba(0,0,0,0.03)]'
                }`}
              >
                {isEditing ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Done Editing
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Guideline
                  </>
                )}
              </button>
            </div>
          )}
        </header>

        {!activeBrand ? (
          <div className="bg-white/70 rounded-[28px] border border-dashed border-black/10 p-16 text-center">
            <Sparkles className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-neutral-600">
              Tidak ada brand yang dipilih. Klik salah satu pill brand di sidebar kiri atau klik{' '}
              <span className="font-semibold text-[#111111]">+ Add Brand</span>.
            </p>
          </div>
        ) : (
          <>
            {/* Top Brand Info Section */}
            <section className="space-y-4">
              {/* Capsule Status & Tipe Brand */}
              <div className="flex flex-wrap items-center gap-2">
                {isEditing ? (
                  <>
                    <select
                      value={activeBrand.status}
                      onChange={(e) => updateActiveBrand({ status: e.target.value })}
                      className="bg-[#E9FF45] text-[#111111] text-[11px] font-semibold px-3 py-1 rounded-full focus:outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      <option value="Review">Review</option>
                    </select>
                    <input
                      type="text"
                      value={activeBrand.category}
                      onChange={(e) => updateActiveBrand({ category: e.target.value })}
                      placeholder="Tipe brand"
                      className="px-3 py-1 rounded-full bg-white border border-black/10 text-xs font-medium text-[#111111] focus:outline-none"
                    />
                  </>
                ) : (
                  <>
                    <span className="bg-[#E9FF45] text-[#111111] text-[11px] font-semibold px-3 py-1 rounded-full">
                      {activeBrand.status}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-neutral-700">
                      {activeBrand.category}
                    </span>
                  </>
                )}
              </div>

              {/* Body Copy About Brand */}
              <div>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={activeBrand.description}
                    onChange={(e) => updateActiveBrand({ description: e.target.value })}
                    placeholder="Deskripsi singkat tentang brand..."
                    className="w-full p-3 rounded-2xl bg-white border border-black/10 text-sm text-neutral-800 leading-relaxed focus:outline-none resize-none"
                  />
                ) : (
                  <p className="text-sm text-neutral-600 leading-relaxed max-w-3xl">
                    {activeBrand.description}
                  </p>
                )}
              </div>

              {/* Body Copy Lead Designer & Last Update */}
              <div className="text-xs text-neutral-500">
                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-1.5">
                      <span>Lead Designer:</span>
                      <input
                        type="text"
                        value={activeBrand.leadDesigner || ''}
                        onChange={(e) => updateActiveBrand({ leadDesigner: e.target.value })}
                        className="px-2.5 py-1 rounded-lg bg-white border border-black/10 text-xs text-neutral-800 focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center gap-1.5">
                      <span>Last Update:</span>
                      <input
                        type="text"
                        value={activeBrand.lastUpdated || ''}
                        onChange={(e) => updateActiveBrand({ lastUpdated: e.target.value })}
                        className="px-2.5 py-1 rounded-lg bg-white border border-black/10 text-xs text-neutral-800 focus:outline-none"
                      />
                    </label>
                    <div className="flex items-center gap-1.5 bg-white border border-black/10 rounded-full px-3 py-1">
                      <BrandIcon name={activeBrand.iconName} className="w-3.5 h-3.5 text-[#111111]" />
                      <select
                        value={activeBrand.iconName || 'lifestyle'}
                        onChange={(e) => updateActiveBrand({ iconName: e.target.value })}
                        className="text-xs font-medium text-[#111111] bg-transparent focus:outline-none"
                      >
                        {BRAND_ICON_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            Icon: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <p>
                    Lead Designer:{' '}
                    <span className="font-medium text-neutral-800">
                      {activeBrand.leadDesigner || 'Team Narrativ'}
                    </span>{' '}
                    · Last Update:{' '}
                    <span className="font-medium text-neutral-800">
                      {activeBrand.lastUpdated || 'Hari ini'}
                    </span>
                  </p>
                )}
              </div>

              {/* 4 Image Square Menyamping (No Slider, Bisa Diganti-Ganti) */}
              <div className="grid grid-cols-4 gap-3 pt-1">
                {[0, 1, 2, 3].map((idx) => {
                  const imgSrc = activeBrand.galleryImages?.[idx] || '';
                  return (
                    <label
                      key={idx}
                      className={`group relative aspect-[4/5] rounded-2xl overflow-hidden border flex items-center justify-center transition-all ${
                        imgSrc
                          ? 'bg-white border-black/[0.06]'
                          : 'bg-white/70 border-dashed border-black/15 hover:border-black/30 hover:bg-white'
                      } cursor-pointer`}
                      title="Klik untuk upload/ganti gambar"
                    >
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleGalleryImageUpload(e.target.files[0], idx);
                          }
                        }}
                      />
                      {imgSrc ? (
                        <>
                          <img
                            src={imgSrc}
                            alt={`${activeBrand.name} visual ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 bg-black/40 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-[11px] font-medium gap-1">
                            <Upload className="w-4 h-4" />
                            <span>Ganti</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 text-neutral-400 group-hover:text-neutral-700 transition-colors p-2 text-center">
                          <ImageIcon className="w-5 h-5" />
                          <span className="text-[11px] font-medium">Upload {idx + 1}</span>
                        </div>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Prominent Navigation Button Tabs (Directly Below 4 Square Images) */}
            <div className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-full bg-black/[0.04] border border-black/[0.04]">
              {[
                { id: 'overview', label: 'Overview & Direction', icon: Compass },
                {
                  id: 'dosdonts',
                  label: "Do's & Don'ts",
                  icon: CheckCircle2
                },
                { id: 'colortype', label: 'Color & Typography', icon: Palette }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold flex items-center gap-2 transition-all ${
                      active
                        ? 'bg-[#111111] text-white shadow-sm'
                        : 'bg-white text-neutral-700 border border-black/10 hover:bg-neutral-50 hover:text-[#111111]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: OVERVIEW & DIRECTION */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* Baris 1: Visual Mood & Character + Target Audience (2 Kolom) */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                  {/* Card 1: Visual Mood & Character — Soft Blue/Lavender/Indigo Gradient */}
                  <div
                    className="rounded-[28px] p-6 text-white flex flex-col justify-between min-h-[200px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
                    style={{
                      background:
                        'radial-gradient(circle at 12% 15%, #E0E7FF 0%, #93C5FD 45%, #4F46E5 100%)'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base sm:text-lg font-semibold tracking-tight text-white/95">
                        Visual Mood & Character
                      </span>
                      <Compass className="w-5 h-5 text-white/85" />
                    </div>
                    <div className="mt-5 space-y-3">
                      {isEditing ? (
                        <>
                          <input
                            type="text"
                            value={activeBrand.tagline || ''}
                            onChange={(e) => updateActiveBrand({ tagline: e.target.value })}
                            placeholder="Tagline karakter visual..."
                            className="w-full px-3.5 py-2 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-lg sm:text-xl font-semibold text-white placeholder-white/70 focus:outline-none focus:border-white"
                          />
                          <input
                            type="text"
                            value={(activeBrand.moodTags || []).join(', ')}
                            onChange={(e) =>
                              updateActiveBrand({
                                moodTags: e.target.value
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean)
                              })
                            }
                            placeholder="Mood tags (pisahkan dengan koma, mis: Hangat, Editorial)"
                            className="w-full px-3.5 py-1.5 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-xs text-white placeholder-white/70 focus:outline-none focus:border-white"
                          />
                        </>
                      ) : (
                        <>
                          <p className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-white">
                            {activeBrand.tagline}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {(activeBrand.moodTags || []).map((tag, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 rounded-full bg-white/25 backdrop-blur-sm text-[11px] font-medium text-white"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Card 2: Target Audience — Frosted Glass Effect */}
                  <div className="bg-white/60 backdrop-blur-xl rounded-[28px] p-6 border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col justify-between min-h-[200px]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-base sm:text-lg font-bold tracking-tight text-[#111111]">
                        Target Audience
                      </span>
                      <div className="w-9 h-9 rounded-full bg-white/70 border border-white/80 backdrop-blur-sm flex items-center justify-center text-[#111111] shadow-xs">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    {isEditing ? (
                      <textarea
                        rows={4}
                        value={activeBrand.targetAudience || ''}
                        onChange={(e) => updateActiveBrand({ targetAudience: e.target.value })}
                        placeholder="Jelaskan profil target audience brand ini (usia, gaya hidup, minat, pain point)..."
                        className="w-full p-3 rounded-2xl bg-white/70 border border-black/10 text-xs text-neutral-800 leading-relaxed focus:outline-none focus:bg-white resize-none"
                      />
                    ) : (
                      <p className="text-sm leading-relaxed text-neutral-600">
                        {activeBrand.targetAudience ||
                          'Belum ada deskripsi Target Audience. Klik Edit Guideline untuk mengisi.'}
                      </p>
                    )}
                  </div>
                </section>

                {/* Baris 2: Client Do's & Client Don'ts Berdampingan (2 Kolom) */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                  {/* Card 3: Client Do's — Original Soft Yellow to Fresh Green Gradient */}
                  <div
                    className="rounded-[28px] p-6 text-white flex flex-col justify-between min-h-[180px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
                    style={{
                      background:
                        'radial-gradient(circle at 12% 15%, #ECE68B 0%, #86D18F 45%, #2EB85C 100%)'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base sm:text-lg font-semibold tracking-tight text-white/95">
                        Client Do's
                      </span>
                      <CheckCircle2 className="w-5 h-5 text-white/85" />
                    </div>
                    <div className="mt-4 space-y-2">
                      {(activeBrand.clientDos || []).length === 0 && !isEditing && (
                        <div className="text-xs bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-white/90">
                          Belum ada poin Client Do's. Klik Edit Guideline untuk menambahkan.
                        </div>
                      )}
                      {(activeBrand.clientDos || []).map((item, idx) => (
                        <div
                          key={idx}
                          className="text-xs leading-snug bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-white"
                        >
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => updateClientDo(idx, e.target.value)}
                                className="flex-1 bg-transparent border-b border-white/40 text-xs text-white placeholder-white/70 focus:outline-none focus:border-white py-0.5"
                              />
                              <button
                                type="button"
                                onClick={() => removeClientDo(idx)}
                                className="p-0.5 text-white/75 hover:text-white"
                                title="Hapus poin"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span>{item}</span>
                          )}
                        </div>
                      ))}
                      {isEditing && (
                        <button
                          type="button"
                          onClick={addClientDo}
                          className="w-full py-1.5 rounded-2xl border border-dashed border-white/50 text-white/95 hover:bg-white/15 text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Tambah Client Do
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card 4: Client Don'ts — Original Lavender-Gray to Warm Orange Gradient */}
                  <div
                    className="rounded-[28px] p-6 text-white flex flex-col justify-between min-h-[180px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
                    style={{
                      background:
                        'radial-gradient(circle at 10% 20%, #C7CBD6 0%, #F4B08A 48%, #F97316 100%)'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base sm:text-lg font-semibold tracking-tight text-white/95">
                        Client Don'ts
                      </span>
                      <ShieldAlert className="w-5 h-5 text-white/85" />
                    </div>
                    <div className="mt-4 space-y-2">
                      {(activeBrand.antiAiRules || []).slice(0, 3).map((rule, idx) => (
                        <div
                          key={idx}
                          className="text-xs leading-snug bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-white"
                        >
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={rule}
                                onChange={(e) => updateAntiAiRule(idx, e.target.value)}
                                className="flex-1 bg-transparent border-b border-white/40 text-xs text-white placeholder-white/70 focus:outline-none focus:border-white py-0.5"
                              />
                              <button
                                type="button"
                                onClick={() => removeAntiAiRule(idx)}
                                className="p-0.5 text-white/75 hover:text-white"
                                title="Hapus aturan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span>{rule}</span>
                          )}
                        </div>
                      ))}
                      {isEditing && (
                        <button
                          type="button"
                          onClick={addAntiAiRule}
                          className="w-full py-1.5 rounded-2xl border border-dashed border-white/50 text-white/95 hover:bg-white/15 text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Tambah Client Don't
                        </button>
                      )}
                    </div>
                  </div>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { key: 'photography', title: 'Photography Direction', icon: Camera },
                    { key: 'lighting', title: 'Lighting & Mood', icon: Sun },
                    { key: 'composition', title: 'Composition', icon: Layout }
                  ].map(({ key, title, icon: Icon }) => (
                    <div
                      key={key}
                      className="bg-white rounded-[24px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
                    >
                      <div className="w-9 h-9 rounded-full bg-[#F5F5F3] flex items-center justify-center mb-4 text-[#111111]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-base font-bold text-[#111111] mb-2">{title}</h4>
                      {isEditing ? (
                        <textarea
                          rows={4}
                          value={activeBrand.visualDirection?.[key] || ''}
                          onChange={(e) => updateVisualDirection(key, e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-[#F5F5F3] border border-black/10 text-xs text-neutral-800 leading-relaxed focus:outline-none focus:bg-white resize-none"
                        />
                      ) : (
                        <p className="text-xs leading-relaxed text-neutral-500">
                          {activeBrand.visualDirection?.[key]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: DO'S & DON'TS (Two Separated Clean Text List Cards, No Visuals Per Point) */}
            {activeTab === 'dosdonts' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                        categoryFilter === cat
                          ? 'bg-[#111111] text-white'
                          : 'bg-white text-neutral-500 hover:text-[#111111] border border-black/5'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Left Card: DO's List */}
                  <div className="bg-white rounded-3xl border border-emerald-200/70 shadow-[0_2px_12px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col">
                    <div className="px-6 py-4 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-sm font-bold text-emerald-900">DO's</h3>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200/60">
                        {filteredRules.filter((r) => (r.doDesc || '').trim() || isEditing).length} items
                      </span>
                    </div>

                    <ul className="divide-y divide-black/[0.04] p-2 flex-1">
                      {filteredRules
                        .filter((r) => (r.doDesc || '').trim() || isEditing)
                        .map((item) => (
                          <li key={`do-${item.id}`} className="p-3.5 flex items-start gap-3">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              {isEditing ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <select
                                      value={item.category}
                                      onChange={(e) =>
                                        updateRule(item.id, { category: e.target.value })
                                      }
                                      className="px-2.5 py-0.5 rounded-full bg-[#F5F5F3] border border-black/10 text-[10px] font-semibold text-neutral-600 focus:outline-none"
                                    >
                                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                                        <option key={cat} value={cat}>
                                          {cat}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => deleteRule(item.id)}
                                      className="p-1 rounded-full text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
                                      title="Hapus item"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={item.doDesc}
                                    onChange={(e) =>
                                      updateRule(item.id, { doDesc: e.target.value })
                                    }
                                    className="w-full p-2 rounded-xl bg-[#F5F5F3] border border-black/10 text-xs text-neutral-800 focus:outline-none focus:bg-white resize-none"
                                  />
                                </div>
                              ) : (
                                <>
                                  <p className="text-[13px] text-neutral-700 leading-relaxed">
                                    {item.doDesc}
                                  </p>
                                  <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50/70 text-emerald-700">
                                    {item.category}
                                  </span>
                                </>
                              )}
                            </div>
                          </li>
                        ))}

                      {filteredRules.filter((r) => (r.doDesc || '').trim()).length === 0 &&
                        !isEditing && (
                          <li className="py-10 text-center text-xs text-neutral-400">
                            Belum ada aturan DO untuk kategori ini.
                          </li>
                        )}
                    </ul>

                    {isEditing && (
                      <div className="p-3 pt-0">
                        <button
                          type="button"
                          onClick={addInlineDoItem}
                          className="w-full py-2.5 rounded-full border border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Do
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Right Card: DON'Ts List */}
                  <div className="bg-white rounded-3xl border border-rose-200/70 shadow-[0_2px_12px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col">
                    <div className="px-6 py-4 bg-rose-50/70 border-b border-rose-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <h3 className="text-sm font-bold text-rose-900">DON'Ts</h3>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-rose-700 border border-rose-200/60">
                        {filteredRules.filter((r) => (r.dontDesc || '').trim() || isEditing).length} items
                      </span>
                    </div>

                    <ul className="divide-y divide-black/[0.04] p-2 flex-1">
                      {filteredRules
                        .filter((r) => (r.dontDesc || '').trim() || isEditing)
                        .map((item) => (
                          <li key={`dont-${item.id}`} className="p-3.5 flex items-start gap-3">
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              {isEditing ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <select
                                      value={item.category}
                                      onChange={(e) =>
                                        updateRule(item.id, { category: e.target.value })
                                      }
                                      className="px-2.5 py-0.5 rounded-full bg-[#F5F5F3] border border-black/10 text-[10px] font-semibold text-neutral-600 focus:outline-none"
                                    >
                                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                                        <option key={cat} value={cat}>
                                          {cat}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => deleteRule(item.id)}
                                      className="p-1 rounded-full text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
                                      title="Hapus item"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={item.dontDesc}
                                    onChange={(e) =>
                                      updateRule(item.id, { dontDesc: e.target.value })
                                    }
                                    className="w-full p-2 rounded-xl bg-white border border-rose-200 text-xs text-neutral-800 focus:outline-none resize-none"
                                  />
                                </div>
                              ) : (
                                <>
                                  <p className="text-[13px] text-neutral-700 leading-relaxed">
                                    {item.dontDesc}
                                  </p>
                                  <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full bg-rose-50/70 text-rose-700">
                                    {item.category}
                                  </span>
                                </>
                              )}
                            </div>
                          </li>
                        ))}

                      {filteredRules.filter((r) => (r.dontDesc || '').trim()).length === 0 &&
                        !isEditing && (
                          <li className="py-10 text-center text-xs text-neutral-400">
                            Belum ada aturan DON'T untuk kategori ini.
                          </li>
                        )}
                    </ul>

                    {isEditing && (
                      <div className="p-3 pt-0">
                        <button
                          type="button"
                          onClick={addInlineDontItem}
                          className="w-full py-2.5 rounded-full border border-dashed border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Don't
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: COLOR & TYPOGRAPHY */}
            {activeTab === 'colortype' && (
              <div className="space-y-5">
                <div className="bg-white rounded-[24px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-[#111111]" />
                      <h3 className="text-sm font-semibold text-[#111111]">Color Palette</h3>
                    </div>
                    <span className="text-[11px] text-neutral-400">
                      {isEditing ? 'Edit warna langsung di kartu' : 'Klik untuk salin kode HEX'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {(activeBrand.colors || []).map((color, idx) =>
                      isEditing ? (
                        <div
                          key={idx}
                          className="rounded-2xl border border-black/10 bg-[#F5F5F3]/50 p-3 space-y-2 relative"
                        >
                          <button
                            type="button"
                            onClick={() => removeColor(idx)}
                            className="absolute top-2 right-2 p-1 rounded-full bg-white text-neutral-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                          <input
                            type="color"
                            value={/^#[0-9A-Fa-f]{6}$/.test(color.hex) ? color.hex : '#111111'}
                            onChange={(e) => updateColor(idx, { hex: e.target.value.toUpperCase() })}
                            className="w-full h-16 rounded-xl cursor-pointer border-0 p-0 bg-transparent"
                          />
                          <input
                            type="text"
                            value={color.role}
                            onChange={(e) => updateColor(idx, { role: e.target.value })}
                            className="w-full text-[10px] uppercase font-semibold text-neutral-500 bg-white rounded-lg px-2 py-1 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={color.name}
                            onChange={(e) => updateColor(idx, { name: e.target.value })}
                            className="w-full text-xs font-semibold text-[#111111] bg-white rounded-lg px-2 py-1 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={color.hex}
                            onChange={(e) => updateColor(idx, { hex: e.target.value })}
                            className="w-full text-xs font-mono text-neutral-600 bg-white rounded-lg px-2 py-1 focus:outline-none"
                          />
                        </div>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => copyToClipboard(color.hex, `HEX ${color.hex} disalin!`)}
                          className="group text-left rounded-2xl border border-black/[0.06] overflow-hidden bg-white hover:shadow-md transition-all"
                        >
                          <div
                            className="h-24 w-full flex items-end justify-end p-2.5"
                            style={{ backgroundColor: color.hex }}
                          >
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
                              <Copy className="w-2.5 h-2.5" /> Copy
                            </span>
                          </div>
                          <div className="p-3.5">
                            <div className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400">
                              {color.role}
                            </div>
                            <div className="text-xs font-semibold text-[#111111] truncate mt-0.5">
                              {color.name}
                            </div>
                            <div className="text-xs font-mono text-neutral-500 mt-1">
                              {color.hex}
                            </div>
                          </div>
                        </button>
                      )
                    )}
                    {isEditing && (
                      <button
                        type="button"
                        onClick={addInlineColor}
                        className="min-h-[168px] rounded-2xl border border-dashed border-black/15 hover:bg-[#F5F5F3] text-neutral-500 text-xs font-medium flex flex-col items-center justify-center gap-1.5 transition-all"
                      >
                        <Plus className="w-4 h-4" /> Add color
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
                  <div className="flex items-center gap-2 mb-5">
                    <Type className="w-4 h-4 text-[#111111]" />
                    <h3 className="text-sm font-semibold text-[#111111]">Typography Pairing</h3>
                  </div>
                  <div className="divide-y divide-black/[0.04]">
                    {(activeBrand.typography || []).map((type, idx) => (
                      <div
                        key={idx}
                        className="py-5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-baseline gap-4"
                      >
                        <div className="md:w-56 shrink-0 space-y-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5F5F3] text-[10px] font-semibold uppercase tracking-wider text-neutral-600">
                            {type.level}
                          </span>
                          {isEditing ? (
                            <>
                              <input
                                type="text"
                                value={type.font}
                                onChange={(e) =>
                                  updateTypography(idx, { font: e.target.value })
                                }
                                className="w-full text-xs font-semibold text-[#111111] bg-[#F5F5F3] rounded-lg px-2 py-1 focus:outline-none"
                              />
                              <input
                                type="text"
                                value={type.size}
                                onChange={(e) =>
                                  updateTypography(idx, { size: e.target.value })
                                }
                                className="w-full text-[11px] text-neutral-600 bg-[#F5F5F3] rounded-lg px-2 py-1 focus:outline-none"
                              />
                            </>
                          ) : (
                            <>
                              <div className="text-xs font-semibold text-[#111111]">{type.font}</div>
                              <div className="text-[11px] text-neutral-500">{type.size}</div>
                              <div className="text-[11px] text-neutral-400">{type.usage}</div>
                            </>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          {isEditing ? (
                            <textarea
                              rows={2}
                              value={type.sample}
                              onChange={(e) =>
                                updateTypography(idx, { sample: e.target.value })
                              }
                              className="w-full p-3 rounded-xl bg-[#F5F5F3] border border-black/10 text-sm text-neutral-800 focus:outline-none focus:bg-white resize-none"
                            />
                          ) : (
                            <p className={type.className}>{type.sample}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* MODAL: SUPABASE SETUP & SCHEMA */}
      {showSupabaseModal && (
        <div className="fixed inset-0 z-50 bg-neutral-900/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#E9FF45] text-[#111111] flex items-center justify-center">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">Supabase Setup & Schema</h3>
                  <p className="text-[11px] text-neutral-500">
                    Siap disambungkan ke proyek Supabase untuk sinkronisasi tim real-time.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSupabaseModal(false)}
                className="p-2 rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F5F3] border border-black/[0.04]">
                <div className="flex items-center gap-3">
                  <Server className="w-4 h-4 text-neutral-500" />
                  <div>
                    <div className="text-xs font-bold text-[#111111]">
                      Status:{' '}
                      {cloudStatus === 'synced'
                        ? 'Terhubung ke Supabase Cloud (Real-time Sync)'
                        : cloudStatus === 'syncing'
                        ? 'Sedang menyinkronkan ke cloud...'
                        : cloudStatus === 'error'
                        ? 'Tabel belum dibuat / perlu menjalankan SQL'
                        : 'Demo / Local State'}
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Setiap perubahan otomatis disimpan ke database Supabase agar muncul di semua browser & device tim.
                    </p>
                    {cloudErrorMsg && (
                      <p className="text-[10px] font-mono text-rose-600 mt-1 break-all">
                        Detail error: {cloudErrorMsg}
                      </p>
                    )}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E9FF45] text-[#111111]">
                  {cloudStatus === 'synced' ? 'Synced' : isSupabaseConfigured ? 'Configured' : 'Local Mode'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    VITE_SUPABASE_URL
                  </label>
                  <input
                    type="text"
                    value={supabaseConfig.url}
                    onChange={(e) =>
                      setSupabaseConfig({ ...supabaseConfig, url: e.target.value })
                    }
                    placeholder="https://your-project-id.supabase.co"
                    className="w-full px-4 py-2.5 text-xs font-mono border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    VITE_SUPABASE_ANON_KEY
                  </label>
                  <input
                    type="password"
                    value={supabaseConfig.anonKey}
                    onChange={(e) =>
                      setSupabaseConfig({ ...supabaseConfig, anonKey: e.target.value })
                    }
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full px-4 py-2.5 text-xs font-mono border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-neutral-800">
                    SQL Schema (Supabase SQL Editor)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      copyToClipboard(SUPABASE_SQL_SCHEMA, 'SQL Schema disalin ke clipboard!');
                      setSqlCopied(true);
                      setTimeout(() => setSqlCopied(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111111] text-white text-[11px] font-semibold hover:bg-neutral-800 transition-colors"
                  >
                    {sqlCopied ? (
                      <>
                        <Check className="w-3 h-3 text-[#E9FF45]" />
                        Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy SQL
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-[#111111] text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-48 leading-relaxed">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between gap-2 bg-neutral-50/50">
              <button
                type="button"
                onClick={forcePushToCloud}
                className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                Push Data ke Cloud
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSupabaseModal(false);
                  showToast('Pengaturan Supabase disimpan secara lokal.');
                }}
                className="px-5 py-2 rounded-full bg-[#111111] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
              >
                Simpan & Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS BRAND */}
      {brandToDelete && (
        <div className="fixed inset-0 z-50 bg-neutral-900/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111111]">Hapus Brand?</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Brand <span className="font-semibold text-neutral-800">{brandToDelete.name}</span> akan dihapus permanen.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBrandToDelete(null)}
                className="px-4 py-2 rounded-full bg-[#F5F5F3] hover:bg-neutral-200/70 text-neutral-700 text-xs font-semibold transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteBrand}
                className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111111] text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-[#E9FF45]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
