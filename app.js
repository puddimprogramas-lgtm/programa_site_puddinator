
const cfg = window.PUDDINATORR_CONFIG || {};

const supabaseReady = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.includes("COLE_AQUI") && !cfg.SUPABASE_ANON_KEY.includes("COLE_AQUI");

const icons = {
  Discord: "◈",
  Twitch: "◉",
  Instagram: "◎",
  YouTube: "▶",
  TikTok: "♪"
};

const fallbackLinks = [
  {
    title: "Discord",
    description: "Entre na comunidade e venha trocar ideia.",
    url: "https://discord.gg/M9JmQafks",
    icon: "◈",
    sort_order: 1
  },
  {
    title: "Twitch",
    description: "Acompanhe as lives e chega no chat.",
    url: "https://twitch.tv/puddinatorr",
    icon: "◉",
    sort_order: 2
  },
  {
    title: "Instagram",
    description: "Novidades, bastidores e momentos.",
    url: "https://www.instagram.com/puddinatorr?jplx=MXJoMzQ2MnlvYTd0cw==",
    icon: "◎",
    sort_order: 3
  },
  {
    title: "YouTube",
    description: "Vídeos, cortes e conteúdos.",
    url: "https://youtube.com/@puddinatorr",
    icon: "▶",
    sort_order: 4
  },
  {
    title: "TikTok",
    description: "Clipes e vídeos rápidos.",
    url: "https://tiktok.com/@puddimnatorr",
    icon: "♪",
    sort_order: 5
  }
];

let db = null;

if (supabaseReady && window.supabase) {
  db = window.supabase.createClient(
    cfg.SUPABASE_URL,
    cfg.SUPABASE_ANON_KEY
  );
}

function safeUrl(url) {
  try {
    const u = new URL(url);
    return ["https:", "http:", "mailto:"].includes(u.protocol)
      ? u.href
      : "#";
  } catch {
    return "#";
  }
}

function renderLinks(links) {
  const grid = document.getElementById("linkGrid");
  grid.innerHTML = "";

  const sorted = [...links].sort(
    (a, b) => (a.sort_order || 0) - (b.sort_order || 0)
  );

  if (!sorted.length) {
    grid.innerHTML = '<div class="empty">Nenhum link publicado ainda. Volte em breve!</div>';
    return;
  }

  sorted.forEach(item => {
    const a = document.createElement("a");
    a.className = "link-card";
    a.href = safeUrl(item.url);

    if (!a.href.endsWith("#") && !a.href.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }

    const icon = document.createElement("span");
    icon.className = "link-icon";
    icon.textContent = item.icon || icons[item.title] || "✦";

    const copy = document.createElement("span");
    copy.className = "link-copy";

    const title = document.createElement("strong");
    title.textContent = item.title;

    const desc = document.createElement("small");
    desc.textContent = item.description || "Acesse meu perfil.";

    copy.append(title, desc);

    const arrow = document.createElement("span");
    arrow.className = "link-arrow";
    arrow.textContent = "↗";

    a.append(icon, copy, arrow);
    grid.appendChild(a);
  });
}

async function loadLinks() {
  if (!db) {
    renderLinks(fallbackLinks);
    return;
  }

  const { data, error } = await db
    .from("public_links")
    .select("id,title,description,url,icon,sort_order")
    .eq("is_active", true)
    .order("sort_order");

  renderLinks(error || !data ? fallbackLinks : data);
}

document.getElementById("year").textContent = new Date().getFullYear();

loadLinks();
