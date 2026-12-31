/*
  PUDDINATORR: PÁGINA PROFISSIONAL
  Os links padrão vêm do config.js. Se o Supabase estiver configurado,
  os links ativos da tabela "professional_links" substituem os padrões
  (e podem ser gerenciados pelo painel admin.html).
*/

const cfg = window.PUDDINATORR_CONFIG || {};

const supabaseReady = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.includes("COLE_AQUI") && !cfg.SUPABASE_ANON_KEY.includes("COLE_AQUI");

function whatsappUrl() {
  if (!cfg.WHATSAPP_NUMBER || cfg.WHATSAPP_NUMBER.includes("COLE")) return "";
  const text = cfg.WHATSAPP_MESSAGE || "";
  return "https://wa.me/" + cfg.WHATSAPP_NUMBER.replace(/\D/g, "") +
    (text ? "?text=" + encodeURIComponent(text) : "");
}

function contactEmailUrl() {
  const email = cfg.CONTACT_EMAIL || "";
  if (!email || email.includes("exemplo.com")) return "";
  return "mailto:" + email + "?subject=" + encodeURIComponent("Proposta profissional");
}

const professionalFallbackLinks = [
  {
    title: "Portfólio",
    description: "Projetos, sites e sistemas que eu já construí.",
    url: cfg.PORTFOLIO_URL || "",
    icon: "◎",
    sort_order: 1
  },
  {
    title: "GitHub",
    description: "Meu código, repositórios e projetos abertos.",
    url: cfg.GITHUB_URL || "",
    icon: "{ }",
    sort_order: 2
  },
  {
    title: "WhatsApp",
    description: "Contato rápido para freelas, parcerias e orçamentos.",
    url: whatsappUrl(),
    icon: "☏",
    sort_order: 3
  },
  {
    title: "Instagram Profissional",
    description: "Bastidores dos projetos, dicas de código e novidades.",
    url: cfg.INSTAGRAM_PRO_URL || "",
    icon: "▣",
    sort_order: 4
  },
  {
    title: "LinkedIn",
    description: "Meu perfil profissional e experiências.",
    url: cfg.LINKEDIN_URL || "",
    icon: "in",
    sort_order: 5
  },
  {
    title: "Meus Jogos",
    description: "Jogos e protótipos que eu criei, grátis para jogar.",
    url: cfg.ITCH_URL || "",
    icon: "▶",
    sort_order: 6
  },
  {
    title: "E-mail",
    description: "Para propostas formais e parcerias de empresas.",
    url: contactEmailUrl(),
    icon: "✉",
    sort_order: 7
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
  const grid = document.getElementById("proGrid");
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
    a.className = "link-card link-card-pro";
    a.href = safeUrl(item.url);

    if (!a.href.endsWith("#") && !a.href.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }

    const icon = document.createElement("span");
    icon.className = "link-icon link-icon-pro";
    icon.textContent = item.icon || "✦";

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

function fillCtas(links) {
  const find = title => links.find(l => l.title.toLowerCase().startsWith(title.toLowerCase()));
  const portfolio = find("Portfólio");
  const whatsapp = find("WhatsApp");

  const portfolioCta = document.getElementById("portfolioCta");
  const whatsappCta = document.getElementById("whatsappCta");
  const collabCta = document.getElementById("collabCta");

  const portfolioUrl = safeUrl(portfolio ? portfolio.url : cfg.PORTFOLIO_URL);
  portfolioCta.href = portfolioUrl === "#" ? "#" : portfolioUrl;

  const whatsUrl = safeUrl(whatsapp ? whatsapp.url : whatsappUrl());
  whatsappCta.href = whatsUrl === "#" ? "#" : whatsUrl;

  collabCta.href = whatsUrl !== "#" ? whatsUrl : (contactEmailUrl() || "#");
}

async function loadLinks() {
  if (!db) {
    renderLinks(professionalFallbackLinks);
    fillCtas(professionalFallbackLinks);
    return;
  }

  const { data, error } = await db
    .from("professional_links")
    .select("id,title,description,url,icon,sort_order")
    .eq("is_active", true)
    .order("sort_order");

  const links = error || !data || !data.length ? professionalFallbackLinks : data;
  renderLinks(links);
  fillCtas(links);
}

document.getElementById("year").textContent = new Date().getFullYear();

loadLinks();
