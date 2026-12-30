const languageNames = {
    csharp: "C# / .NET",
    python: "Python",
    sql: "SQL / MySQL",
    javascript: "JavaScript",
    htmlcss: "HTML & CSS"
};

const API_URL = "./api.php";
const WORKSPACES = ["personal", "team"];
const favoriteStorageKey = "devsnippet:favorites";
const snippetsStorageKey = "devsnippet:snippets";
const metaStorageKey = "devsnippet:meta";
const migrationFlagKey = "devsnippet:mysql_migrated_v1";

const snippetsContainer = document.getElementById("snippetsContainer");
const searchInput = document.getElementById("searchInput");
const workspaceSelect = document.getElementById("workspaceSelect");
const roleSelect = document.getElementById("roleSelect");
const addSnippetButton = document.getElementById("addSnippetButton");
const storageStatus = document.getElementById("storageStatus");
const notice = document.getElementById("appNotice");
const starterPacksDropdown = document.getElementById("starterPacksDropdown");
const starterPacksToggle = document.getElementById("starterPacksToggle");
const starterPacksMenu = document.getElementById("starterPacksMenu");
const focusSnippetModal = document.getElementById("focusSnippetModal");

const STARTER_PACKS = [
    {
        id: "csharp-basics",
        name: "C# Temelleri",
        icon: "fa-solid fa-hashtag",
        description: "LINQ filtreleme, HttpClient async istek ve record kullanımı",
        snippets: [
            {
                id: "SNP-PACK-CS-01",
                title: "C# LINQ Filtreleme ve Sıralama",
                language: "csharp",
                description: "Koleksiyon içindeki aktif kayıtları LINQ ile filtreleyip tarihe göre sıralar.",
                tags: ["csharp", "linq", "koleksiyon"],
                code: `using System;\nusing System.Linq;\nusing System.Collections.Generic;\n\nvar activeUsers = users\n    .Where(u => u.IsActive)\n    .OrderByDescending(u => u.CreatedAt)\n    .Select(u => new { u.Id, u.FullName })\n    .ToList();`
            },
            {
                id: "SNP-PACK-CS-02",
                title: "C# Async/Await HttpClient JSON İsteği",
                language: "csharp",
                description: "HttpClient ile asenkron GET isteği yapıp JSON verisini modele dönüştürür.",
                tags: ["csharp", "async", "http"],
                code: `using System.Net.Http;\nusing System.Net.Http.Json;\n\nusing var client = new HttpClient();\nvar items = await client.GetFromJsonAsync<List<SnippetDto>>("https://api.example.com/snippets");`
            },
            {
                id: "SNP-PACK-CS-03",
                title: "C# Record ve Pattern Matching",
                language: "csharp",
                description: "Değişmez veri modeli (record) ve switch expression ile sade durum yönetimi.",
                tags: ["csharp", "record", "dotnet"],
                code: `public record SnippetItem(string Id, string Title, string Language);\n\nstring GetBadge(SnippetItem item) => item.Language switch\n{\n    "csharp" => "C# / .NET",\n    "sql" => "SQL / MySQL",\n    _ => item.Language\n};`
            }
        ]
    },
    {
        id: "htmlcss-starter",
        name: "HTML/CSS Başlangıç",
        icon: "fa-brands fa-html5",
        description: "Flexbox merkezleme, responsive CSS Grid ve semantik HTML5 iskeleti",
        snippets: [
            {
                id: "SNP-PACK-HC-01",
                title: "CSS Flexbox Tam Merkezleme ve Kart",
                language: "htmlcss",
                description: "Bir bileşeni hem yatay hem dikey eksende ortalamak için temiz Flexbox kalıbı.",
                tags: ["css", "flexbox", "layout"],
                code: `.center-wrapper {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 100vh;\n  background: #0f172a;\n}\n\n.card {\n  padding: 24px;\n  border-radius: 12px;\n  background: #1e293b;\n  border: 1px solid #334155;\n}`
            },
            {
                id: "SNP-PACK-HC-02",
                title: "Responsive CSS Grid Kart Izgarası",
                language: "htmlcss",
                description: "Media query yazmadan ekran genişliğine göre otomatik sığan grid yapısı.",
                tags: ["css", "grid", "responsive"],
                code: `.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 20px;\n}`
            },
            {
                id: "SNP-PACK-HC-03",
                title: "Semantik HTML5 Temel Sayfa İskeleti",
                language: "htmlcss",
                description: "SEO ve erişilebilirlik uyumlu başlangıç HTML5 şablonu.",
                tags: ["html5", "semantik", "başlangıç"],
                code: `<!DOCTYPE html>\n<html lang="tr">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Yeni Sayfa</title>\n</head>\n<body>\n  <header><nav>Menü</nav></header>\n  <main><section><h1>Merhaba</h1></section></main>\n  <footer>&copy; 2026</footer>\n</body>\n</html>`
            }
        ]
    },
    {
        id: "sql-crud",
        name: "SQL CRUD",
        icon: "fa-solid fa-database",
        description: "CREATE TABLE, INSERT, JOIN SELECT, UPDATE ve DELETE örnekleri",
        snippets: [
            {
                id: "SNP-PACK-SQL-01",
                title: "SQL Tablo Oluşturma ve INSERT",
                language: "sql",
                description: "UTF-8 destekli tablo tanımı ve örnek kayıt ekleme sorgusu.",
                tags: ["sql", "mysql", "insert", "crud"],
                code: `CREATE TABLE IF NOT EXISTS snippets (\n  id VARCHAR(64) PRIMARY KEY,\n  title VARCHAR(255) NOT NULL,\n  language VARCHAR(50) NOT NULL,\n  scope VARCHAR(50) NOT NULL DEFAULT 'Kişisel',\n  code LONGTEXT NOT NULL,\n  created_at DATE NOT NULL\n) CHARACTER SET utf8mb4;\n\nINSERT INTO snippets (id, title, language, scope, code, created_at)\nVALUES ('SNP-1001', 'Örnek Sorgu', 'sql', 'Kişisel', 'SELECT NOW();', CURDATE());`
            },
            {
                id: "SNP-PACK-SQL-02",
                title: "SQL Filtreli SELECT ve GROUP BY",
                language: "sql",
                description: "Dillere göre toplam kayıt sayısını azalan sırada özetler.",
                tags: ["sql", "select", "group-by", "crud"],
                code: `SELECT language, COUNT(*) AS toplam_kayit\nFROM snippets\nWHERE scope = 'Kişisel'\nGROUP BY language\nORDER BY toplam_kayit DESC;`
            },
            {
                id: "SNP-PACK-SQL-03",
                title: "SQL Güvenli UPDATE ve DELETE",
                language: "sql",
                description: "Birincil anahtar (WHERE id = ...) ile hedefli güncelleme ve silme kalıbı.",
                tags: ["sql", "update", "delete", "crud"],
                code: `UPDATE snippets\nSET title = 'Güncellenmiş Başlık', scope = 'Ekip / Takım'\nWHERE id = 'SNP-1001';\n\nDELETE FROM snippets\nWHERE id = 'SNP-1001';`
            }
        ]
    },
    {
        id: "js-py-essentials",
        name: "JS & Python Hızlı Başlangıç",
        icon: "fa-solid fa-bolt",
        description: "Fetch JSON isteği, Debounce ve Python liste üreteci örnekleri",
        snippets: [
            {
                id: "SNP-PACK-JP-01",
                title: "JavaScript Fetch API ile JSON İşleme",
                language: "javascript",
                description: "Hata kontrollü async/await fetch GET örneği.",
                tags: ["javascript", "fetch", "api"],
                code: `async function fetchSnippets() {\n  const res = await fetch("./api.php");\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return await res.json();\n}`
            },
            {
                id: "SNP-PACK-JP-02",
                title: "JavaScript Debounce Fonksiyonu",
                language: "javascript",
                description: "Arama kutusu gibi sık tetiklenen olaylarda performansı artırır.",
                tags: ["javascript", "debounce", "performans"],
                code: `function debounce(fn, delay = 250) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}`
            },
            {
                id: "SNP-PACK-JP-03",
                title: "Python Liste Üreteci ve Sözlük Filtreleme",
                language: "python",
                description: "List comprehension ile koşullu veri dönüşümü.",
                tags: ["python", "comprehension", "temel"],
                code: `snippets = [\n    {"title": "Auth", "lang": "python"},\n    {"title": "Grid", "lang": "htmlcss"}\n]\npy_titles = [s["title"] for s in snippets if s["lang"] == "python"]\nprint(py_titles)`
            }
        ]
    }
];

let allApiSnippets = [];
let snippets = [];
let selectedLanguage = "all";
let activeSharedSnippetId = null;
let initialUrlHandled = false;
let currentFocusSnippet = null;
let isInstallingPack = false;
let noticeTimeout;
const syncChannel = typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("devsnippet-sync")
    : null;

function showToast(message, isError = false) {
    notice.textContent = message;
    notice.classList.toggle("notice-error", isError);
    notice.classList.add("visible");
    notice.setAttribute("aria-live", isError ? "assertive" : "polite");
    window.clearTimeout(noticeTimeout);
    noticeTimeout = window.setTimeout(() => notice.classList.remove("visible"), isError ? 4200 : 2800);
}

function workspaceToScope(workspace) {
    return workspace === "team" ? "Ekip / Takım" : "Kişisel";
}

function scopeToWorkspace(scope) {
    const normalized = String(scope || "").trim().toLocaleLowerCase("tr");
    if (
        normalized === "team" ||
        normalized.includes("ekip") ||
        normalized.includes("takım") ||
        normalized.includes("takim")
    ) {
        return "team";
    }
    return "personal";
}

function normalizeLanguage(language) {
    const raw = String(language || "").trim().toLocaleLowerCase("tr");
    if (Object.hasOwn(languageNames, raw)) return raw;
    if (raw.includes("c#") || raw.includes("csharp") || raw.includes(".net")) return "csharp";
    if (raw.includes("py")) return "python";
    if (raw.includes("sql")) return "sql";
    if (raw.includes("html") || raw.includes("css")) return "htmlcss";
    if (raw.includes("js") || raw.includes("javascript")) return "javascript";
    return "javascript";
}

function readMetaMap() {
    try {
        const raw = localStorage.getItem(metaStorageKey);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function saveMetaEntry(id, description, tags = []) {
    try {
        const meta = readMetaMap();
        meta[id] = {
            description: typeof description === "string" ? description.trim() : "",
            tags: Array.isArray(tags) ? tags : []
        };
        localStorage.setItem(metaStorageKey, JSON.stringify(meta));
    } catch (error) {
        console.warn("Ek meta bilgisi kaydedilemedi:", error);
    }
}

function apiRowToSnippet(row, metaMap = readMetaMap()) {
    const id = String(row.id || "");
    const meta = metaMap[id] || {};
    const dateValue = typeof row.created_at === "string" && row.created_at
        ? row.created_at.slice(0, 10)
        : new Date().toISOString().slice(0, 10);
    const scope = row.scope || "Kişisel";

    return {
        id,
        title: String(row.title || "").trim(),
        language: normalizeLanguage(row.language),
        scope,
        workspace: scopeToWorkspace(scope),
        description: typeof row.description === "string" ? row.description : (meta.description || ""),
        tags: Array.isArray(row.tags) ? row.tags : (Array.isArray(meta.tags) ? meta.tags : []),
        code: typeof row.code === "string" ? row.code : "",
        date: dateValue,
        created_at: dateValue
    };
}

function snippetToApiPayload(snippet) {
    const today = new Date().toISOString().slice(0, 10);
    const createdAt = (snippet.created_at || snippet.date || today).slice(0, 10);
    return {
        id: String(snippet.id || "").slice(0, 64),
        title: String(snippet.title || "").trim().slice(0, 255),
        language: normalizeLanguage(snippet.language),
        scope: snippet.scope || workspaceToScope(snippet.workspace),
        code: typeof snippet.code === "string" ? snippet.code : "",
        created_at: createdAt
    };
}

async function apiRequest(method = "GET", payload = null, query = "") {
    if (window.location.protocol === "file:") {
        throw new Error("Veritabanı API'si (./api.php) file:// üzerinden çalışmaz. Lütfen uygulamayı XAMPP üzerinden (http://localhost/devsnippet/) açın.");
    }

    const url = query ? `${API_URL}${query}` : API_URL;
    const options = {
        method,
        headers: { Accept: "application/json" }
    };
    if (payload !== null && (method === "POST" || method === "PUT")) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(payload);
    }

    let response;
    try {
        response = await fetch(url, options);
    } catch {
        throw new Error("API sunucusuna (./api.php) ulaşılamadı. XAMPP Apache ve MySQL servislerinin çalıştığını kontrol edin.");
    }

    const rawText = await response.text();
    if (rawText.trim().startsWith("<?php")) {
        throw new Error("PHP sunucusu ./api.php dosyasını çalıştırmıyor. Sayfayı XAMPP Apache üzerinden açtığınızdan emin olun.");
    }

    let data = null;
    if (rawText.trim()) {
        try {
            data = JSON.parse(rawText);
        } catch {
            throw new Error(`API geçersiz yanıt döndürdü (HTTP ${response.status}). Veritabanı bağlantısını kontrol edin.`);
        }
    }

    if (!response.ok || (data && !Array.isArray(data) && data.ok === false)) {
        const detail = data && (data.error || data.message || data.detail);
        throw new Error(detail ? `API hatası: ${detail}` : `Sunucu ${response.status} hatası döndürdü.`);
    }

    return data;
}

function readFavorites() {
    try {
        const storedFavorites = localStorage.getItem(favoriteStorageKey);
        if (!storedFavorites) return new Set();

        const parsedFavorites = JSON.parse(storedFavorites);
        if (!Array.isArray(parsedFavorites) || !parsedFavorites.every(id => typeof id === "string")) {
            throw new Error("Favori verisi beklenen biçimde değil.");
        }
        return new Set(parsedFavorites);
    } catch (error) {
        console.error("Favoriler okunamadı:", error);
        showToast("Favoriler yüklenemedi. Tarayıcı depolama ayarlarını kontrol edin.", true);
        return new Set();
    }
}

let favoriteIds = readFavorites();

function saveFavorites() {
    try {
        localStorage.setItem(favoriteStorageKey, JSON.stringify([...favoriteIds]));
        return true;
    } catch (error) {
        console.error("Favoriler kaydedilemedi:", error);
        return false;
    }
}

function createIcon(className) {
    const icon = document.createElement("i");
    icon.className = className;
    icon.setAttribute("aria-hidden", "true");
    return icon;
}

function createButton(className, iconClass, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.append(createIcon(iconClass), document.createTextNode(` ${label}`));
    button.addEventListener("click", onClick);
    return button;
}

function toggleFavorite(snippet, button) {
    const isFavorite = favoriteIds.has(snippet.id);
    if (isFavorite) {
        favoriteIds.delete(snippet.id);
    } else {
        favoriteIds.add(snippet.id);
    }

    button.classList.toggle("is-favorite", !isFavorite);
    button.setAttribute("aria-pressed", String(!isFavorite));
    button.setAttribute("aria-label", !isFavorite ? "Favorilerden çıkar" : "Favorilere ekle");
    button.replaceChildren(
        createIcon(!isFavorite ? "fa-solid fa-heart" : "fa-regular fa-heart"),
        document.createTextNode(!isFavorite ? " Favoride" : " Favori")
    );

    if (!saveFavorites()) {
        showToast("Favori durumu bu oturum için değiştirildi ancak kaydedilemedi.", true);
        return;
    }
    showToast(!isFavorite ? "Snippet favorilere eklendi." : "Snippet favorilerden çıkarıldı.");
}

async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.append(temporaryInput);
    try {
        temporaryInput.select();
        if (!document.execCommand("copy")) {
            throw new Error("Tarayıcı panoya kopyalamayı desteklemiyor.");
        }
    } finally {
        temporaryInput.remove();
    }
}

async function copyCode(code) {
    try {
        await copyTextToClipboard(code);
        showToast("Kod panoya kopyalandı.");
    } catch (error) {
        console.error("Kod panoya kopyalanamadı:", error);
        showToast("Kod kopyalanamadı. Tarayıcı pano izinlerini kontrol edin.", true);
    }
}

function buildShareUrl(snippetId) {
    const url = new URL(window.location.href);
    url.searchParams.set("id", snippetId);
    return url.toString();
}

async function shareSnippetLink(snippet) {
    const shareUrl = buildShareUrl(snippet.id);
    try {
        window.history.replaceState({ snippetId: snippet.id }, "", shareUrl);
    } catch (error) {
        console.warn("URL güncellenemedi:", error);
    }

    activeSharedSnippetId = snippet.id;
    document.querySelectorAll(".snippet-card.is-shared-focus").forEach(el => {
        el.classList.remove("is-shared-focus");
    });
    const matchingCard = findCardBySnippetId(snippet.id);
    if (matchingCard) {
        matchingCard.classList.add("is-shared-focus");
    }

    try {
        await copyTextToClipboard(shareUrl);
        showToast("Paylaşılabilir snippet linki panoya kopyalandı.");
    } catch (error) {
        console.error("Paylaşım linki kopyalanamadı:", error);
        showToast("URL güncellendi ancak panoya kopyalanamadı. Adres çubuğundan kopyalayabilirsiniz.", true);
    }
}

function findCardBySnippetId(snippetId) {
    const cards = snippetsContainer.querySelectorAll(".snippet-card");
    for (const card of cards) {
        if (card.dataset.snippetId === snippetId) return card;
    }
    return null;
}

function updateFocusFavoriteButton(snippet) {
    const favBtn = document.getElementById("focusFavoriteBtn");
    if (!favBtn || !snippet) return;
    const isFav = favoriteIds.has(snippet.id);
    favBtn.classList.toggle("is-favorite", isFav);
    favBtn.setAttribute("aria-pressed", String(isFav));
    favBtn.replaceChildren(
        createIcon(isFav ? "fa-solid fa-heart" : "fa-regular fa-heart"),
        document.createTextNode(isFav ? " Favoride" : " Favori")
    );
}

function openFocusModal(snippet) {
    if (!focusSnippetModal || !snippet) return;
    currentFocusSnippet = snippet;

    const metaEl = document.getElementById("focusModalMeta");
    const langBadge = document.createElement("span");
    langBadge.className = `lang-tag lang-${snippet.language}`;
    langBadge.textContent = languageNames[snippet.language] || snippet.language;

    const idPill = document.createElement("span");
    idPill.className = "focus-meta-pill";
    idPill.textContent = `ID: ${snippet.id}`;

    const scopePill = document.createElement("span");
    scopePill.className = "focus-meta-pill";
    scopePill.textContent = snippet.scope || workspaceToScope(snippet.workspace);

    const datePill = document.createElement("span");
    datePill.className = "focus-meta-pill";
    datePill.textContent = snippet.date;

    metaEl.replaceChildren(langBadge, scopePill, idPill, datePill);
    document.getElementById("focusModalTitle").textContent = snippet.title;

    const descEl = document.getElementById("focusModalDesc");
    if (snippet.description) {
        descEl.textContent = snippet.description;
        descEl.hidden = false;
    } else {
        descEl.textContent = "";
        descEl.hidden = true;
    }

    const tagsEl = document.getElementById("focusModalTags");
    tagsEl.replaceChildren();
    if (Array.isArray(snippet.tags) && snippet.tags.length > 0) {
        snippet.tags.forEach(tag => {
            const chip = document.createElement("span");
            chip.className = "snippet-tag-chip";
            chip.textContent = `#${tag}`;
            tagsEl.append(chip);
        });
        tagsEl.hidden = false;
    } else {
        tagsEl.hidden = true;
    }

    document.getElementById("focusModalCode").textContent = snippet.code;
    updateFocusFavoriteButton(snippet);

    document.getElementById("focusFavoriteBtn").onclick = () => {
        toggleFavorite(snippet, document.getElementById("focusFavoriteBtn"));
        filterSnippets();
        updateFocusFavoriteButton(snippet);
    };
    document.getElementById("focusShareBtn").onclick = () => shareSnippetLink(snippet);
    document.getElementById("focusCopyBtn").onclick = () => copyCode(snippet.code);
    const focusAiBtn = document.getElementById("focusAiExplainBtn");
    if (focusAiBtn) {
        focusAiBtn.onclick = () => {
            closeFocusModal();
            openAiDrawer("explain", snippet);
        };
    }

    focusSnippetModal.classList.add("active");
}

function closeFocusModal() {
    if (!focusSnippetModal) return;
    focusSnippetModal.classList.remove("active");
    currentFocusSnippet = null;
}

function focusSharedSnippetById(snippetId, options = { openModal: true }) {
    if (!snippetId) return;
    const target = allApiSnippets.find(item => item.id === snippetId);
    if (!target) {
        showToast(`Linkteki snippet (${snippetId}) bulunamadı veya silinmiş olabilir.`, true);
        return;
    }

    if (workspaceSelect.value !== target.workspace) {
        workspaceSelect.value = target.workspace;
    }
    if (selectedLanguage !== "all" && selectedLanguage !== target.language) {
        selectedLanguage = "all";
        document.querySelectorAll(".cat-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.lang === "all");
        });
    }
    if (searchInput.value.trim()) {
        searchInput.value = "";
    }

    activeSharedSnippetId = target.id;
    applyWorkspaceFilter();

    window.requestAnimationFrame(() => {
        const card = findCardBySnippetId(target.id);
        if (card) {
            card.classList.add("is-shared-focus");
            card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });

    if (options.openModal !== false) {
        openFocusModal(target);
    }
}

function createSnippetCard(snippet) {
    const card = document.createElement("article");
    card.className = `snippet-card${activeSharedSnippetId === snippet.id ? " is-shared-focus" : ""}`;
    card.dataset.snippetId = snippet.id;

    const header = document.createElement("div");
    header.className = "snippet-header";

    const titleGroup = document.createElement("div");
    titleGroup.className = "snippet-title-group";
    const languageTag = document.createElement("span");
    languageTag.className = `lang-tag lang-${snippet.language}`;
    languageTag.textContent = languageNames[snippet.language] || snippet.language;
    const title = document.createElement("h3");
    title.className = "snippet-title";
    title.textContent = snippet.title;
    titleGroup.append(languageTag, title);

    const actions = document.createElement("div");
    actions.className = "card-actions";
    const isFavorite = favoriteIds.has(snippet.id);
    const favoriteButton = createButton(
        `btn-small btn-favorite${isFavorite ? " is-favorite" : ""}`,
        isFavorite ? "fa-solid fa-heart" : "fa-regular fa-heart",
        isFavorite ? "Favoride" : "Favori",
        () => toggleFavorite(snippet, favoriteButton)
    );
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.setAttribute("aria-label", isFavorite ? "Favorilerden çıkar" : "Favorilere ekle");

    const shareButton = createButton(
        "btn-small btn-share",
        "fa-solid fa-link",
        "Linki Kopyala",
        () => shareSnippetLink(snippet)
    );
    shareButton.title = "Bu snippet için paylaşılabilir bağlantıyı kopyala";

    const aiExplainButton = createButton(
        "btn-small btn-ai",
        "fa-solid fa-wand-magic-sparkles",
        "AI Açıkla",
        () => openAiDrawer("explain", snippet)
    );
    aiExplainButton.title = "Bu kodu AI Asistan ile satır satır açıkla";

    const copyButton = createButton(
        "btn-copy",
        "fa-regular fa-copy",
        "Kopyala",
        () => copyCode(snippet.code)
    );
    actions.append(aiExplainButton, favoriteButton, shareButton, copyButton);
    header.append(titleGroup, actions);

    const body = document.createElement("div");
    body.className = "snippet-body";
    if (snippet.description) {
        const description = document.createElement("p");
        description.className = "snippet-desc";
        description.textContent = snippet.description;
        body.append(description);
    }
    if (Array.isArray(snippet.tags) && snippet.tags.length > 0) {
        const tagsWrap = document.createElement("div");
        tagsWrap.className = "snippet-tags";
        snippet.tags.forEach(tag => {
            const chip = document.createElement("span");
            chip.className = "snippet-tag-chip";
            chip.textContent = `#${tag}`;
            tagsWrap.append(chip);
        });
        body.append(tagsWrap);
    }
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.textContent = snippet.code;
    pre.append(code);
    body.append(pre);

    const footer = document.createElement("div");
    footer.className = "snippet-footer";
    const date = document.createElement("span");
    date.textContent = snippet.date;
    footer.append(date);
    body.append(footer);
    card.append(header, body);
    return card;
}

function updateLanguageCounts() {
    const counts = {
        all: snippets.length,
        csharp: 0,
        python: 0,
        sql: 0,
        javascript: 0,
        htmlcss: 0
    };
    snippets.forEach(snippet => {
        if (Object.hasOwn(counts, snippet.language)) counts[snippet.language]++;
    });

    const countElements = {
        all: "countAll",
        csharp: "countCsharp",
        python: "countPython",
        sql: "countSql",
        javascript: "countJs",
        htmlcss: "countHtmlCss"
    };
    Object.entries(countElements).forEach(([language, elementId]) => {
        document.getElementById(elementId).textContent = counts[language];
    });
}

function getSnippetsStorageKey(workspace = workspaceSelect.value) {
    return `${snippetsStorageKey}:${workspace}`;
}

function readLegacyLocalSnippets() {
    const legacyItems = [];
    const seenIds = new Set();

    WORKSPACES.forEach(workspace => {
        try {
            const raw = localStorage.getItem(getSnippetsStorageKey(workspace));
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return;

            parsed.forEach(item => {
                if (!item || !item.id || seenIds.has(String(item.id))) return;
                seenIds.add(String(item.id));
                legacyItems.push({
                    ...item,
                    id: String(item.id).slice(0, 64),
                    workspace: item.workspace === "team" ? "team" : workspace
                });
            });
        } catch (error) {
            console.warn(`${workspace} eski localStorage kayıtları okunamadı:`, error);
        }
    });

    return legacyItems;
}

async function migrateLocalStorageToMySql(existingServerIds = new Set(), options = {}) {
    const force = Boolean(options.force);
    if (!force && localStorage.getItem(migrationFlagKey) === "1") {
        return { skipped: true, migrated: 0, failed: 0 };
    }

    const legacyItems = readLegacyLocalSnippets();
    if (legacyItems.length === 0) {
        localStorage.setItem(migrationFlagKey, "1");
        return { skipped: false, migrated: 0, failed: 0 };
    }

    let migrated = 0;
    let failed = 0;

    for (const item of legacyItems) {
        if (existingServerIds.has(item.id)) continue;
        try {
            const payload = snippetToApiPayload(item);
            await apiRequest("POST", payload);
            if (item.description || (Array.isArray(item.tags) && item.tags.length > 0)) {
                saveMetaEntry(payload.id, item.description || "", item.tags || []);
            }
            existingServerIds.add(payload.id);
            migrated += 1;
        } catch (error) {
            console.warn(`Eski kayıt (${item.id}) MySQL'e aktarılamadı:`, error);
            failed += 1;
        }
    }

    if (failed === 0) {
        localStorage.setItem(migrationFlagKey, "1");
    }

    if (migrated > 0) {
        showToast(`Tarayıcıdaki ${migrated} eski localStorage kaydı tek seferlik MySQL veritabanına aktarıldı.`);
    } else if (failed > 0) {
        showToast(`${failed} eski kayıt MySQL'e aktarılırken hata oluştu.`, true);
    }

    return { skipped: false, migrated, failed };
}

function applyWorkspaceFilter() {
    const activeWorkspace = workspaceSelect.value;
    snippets = allApiSnippets.filter(snippet => snippet.workspace === activeWorkspace);
    filterSnippets();
}

function filterSnippets() {
    const searchTerm = searchInput.value.trim().toLocaleLowerCase("tr");
    const sortOrder = document.getElementById("sortBy").value;
    const visibleSnippets = snippets
        .filter(snippet => selectedLanguage === "all" || snippet.language === selectedLanguage)
        .filter(snippet => {
            const searchableText = [
                snippet.title,
                snippet.description,
                snippet.language,
                languageNames[snippet.language] || "",
                Array.isArray(snippet.tags) ? snippet.tags.join(" ") : "",
                snippet.code
            ].join(" ").toLocaleLowerCase("tr");
            return searchableText.includes(searchTerm);
        })
        .sort((first, second) => {
            const dateOrder = (first.date || "").localeCompare(second.date || "");
            return sortOrder === "oldest" ? dateOrder : -dateOrder;
        });

    snippetsContainer.replaceChildren();
    if (visibleSnippets.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "empty-state";
        emptyState.textContent = snippets.length
            ? "Aramanızla eşleşen kod parçacığı bulunamadı."
            : "Bu çalışma alanında henüz kod parçacığı yok.";
        snippetsContainer.append(emptyState);
    } else {
        visibleSnippets.forEach(snippet => snippetsContainer.append(createSnippetCard(snippet)));
    }

    document.getElementById("snippetCount").textContent = visibleSnippets.length;
    updateLanguageCounts();
}

function isFileProtocol() {
    return window.location.protocol === "file:";
}

function readAllLocalFallbackSnippets() {
    const metaMap = readMetaMap();
    return readLegacyLocalSnippets().map(item => {
        const normalized = apiRowToSnippet({
            id: item.id,
            title: item.title,
            language: item.language,
            scope: item.scope || workspaceToScope(item.workspace),
            code: item.code,
            created_at: item.created_at || item.date
        }, metaMap);
        if (!normalized.description && item.description) normalized.description = item.description;
        if (normalized.tags.length === 0 && Array.isArray(item.tags)) normalized.tags = item.tags;
        return normalized;
    });
}

function saveLocalFallbackSnippet(payload, description = "", tags = []) {
    const workspace = scopeToWorkspace(payload.scope);
    const key = getSnippetsStorageKey(workspace);
    let list = [];
    try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) list = parsed;
    } catch {
        list = [];
    }
    const record = {
        id: payload.id,
        title: payload.title,
        language: payload.language,
        scope: payload.scope,
        workspace,
        description,
        tags,
        code: payload.code,
        date: payload.created_at,
        created_at: payload.created_at
    };
    const idx = list.findIndex(item => item.id === record.id);
    if (idx === -1) list.push(record);
    else list[idx] = record;
    localStorage.setItem(key, JSON.stringify(list));
}

async function loadSnippets() {
    if (isFileProtocol()) {
        allApiSnippets = readAllLocalFallbackSnippets();
        storageStatus.textContent = `Yerel depolama modu (file://) — Toplam ${allApiSnippets.length} kayıt. (MySQL için localhost/devsnippet/ kullanın)`;
        const sharedIdParam = !initialUrlHandled
            ? new URLSearchParams(window.location.search).get("id")
            : null;
        if (sharedIdParam) {
            initialUrlHandled = true;
            focusSharedSnippetById(sharedIdParam.trim(), { openModal: true });
        } else {
            applyWorkspaceFilter();
        }
        refreshAiSnippetSelector();
        return;
    }

    storageStatus.textContent = "MySQL veritabanından snippet'lar yükleniyor...";
    try {
        let rows = await apiRequest("GET");
        if (!Array.isArray(rows)) {
            throw new Error("API beklenen liste biçiminde yanıt döndürmedi.");
        }

        const serverIds = new Set(rows.map(row => String(row.id || "")));
        const migrationResult = await migrateLocalStorageToMySql(serverIds);
        if (migrationResult.migrated > 0) {
            rows = await apiRequest("GET");
            if (!Array.isArray(rows)) rows = [];
        }

        const metaMap = readMetaMap();
        allApiSnippets = rows.map(row => apiRowToSnippet(row, metaMap));
        storageStatus.textContent = `MySQL veritabanına bağlı (./api.php) — Toplam ${allApiSnippets.length} kayıt.`;

        const sharedIdParam = !initialUrlHandled
            ? new URLSearchParams(window.location.search).get("id")
            : null;
        if (sharedIdParam) {
            initialUrlHandled = true;
            focusSharedSnippetById(sharedIdParam.trim(), { openModal: true });
        } else {
            applyWorkspaceFilter();
        }
        refreshAiSnippetSelector();
    } catch (error) {
        allApiSnippets = [];
        snippets = [];
        storageStatus.textContent = `API hatası: ${error.message}`;
        filterSnippets();
        refreshAiSnippetSelector();
        showToast(error.message, true);
    }
}

function filterByLanguage(language, button) {
    selectedLanguage = language;
    document.querySelectorAll(".cat-btn").forEach(categoryButton => {
        categoryButton.classList.toggle("active", categoryButton === button);
    });
    filterSnippets();
}

function openAddModal() {
    if (roleSelect.value === "viewer") {
        showToast("Viewer rolü snippet ekleyemez.", true);
        return;
    }
    document.getElementById("addModal").classList.add("active");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("active");
}

async function handleFormSubmit(event) {
    event.preventDefault();
    if (roleSelect.value === "viewer") {
        showToast("Viewer rolü snippet ekleyemez.", true);
        return;
    }

    const title = document.getElementById("formTitle").value.trim();
    const language = document.getElementById("formLanguage").value;
    const description = document.getElementById("formDescription").value.trim();
    const code = document.getElementById("formCode").value;

    if (!title || !code.trim()) {
        showToast("Başlık ve kod içeriği alanları boş bırakılamaz.", true);
        return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const snippetId = window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : `SNP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const payload = {
        id: snippetId.slice(0, 64),
        title,
        language: normalizeLanguage(language),
        scope: workspaceToScope(workspaceSelect.value),
        code,
        created_at: today
    };

    const saveButton = document.getElementById("saveSnippetButton");
    if (saveButton) saveButton.disabled = true;

    try {
        if (isFileProtocol()) {
            saveLocalFallbackSnippet(payload, description, []);
            if (description) saveMetaEntry(payload.id, description, []);
            document.getElementById("addSnippetForm").reset();
            closeModal("addModal");
            await loadSnippets();
            showToast("Kod parçacığı yerel depolamaya kaydedildi.");
            return;
        }
        await apiRequest("POST", payload);
        if (description) {
            saveMetaEntry(payload.id, description, []);
        }
        document.getElementById("addSnippetForm").reset();
        closeModal("addModal");
        if (syncChannel) syncChannel.postMessage({ type: "snippets-updated" });
        await loadSnippets();
        showToast("Kod parçacığı MySQL veritabanına kaydedildi.");
    } catch (error) {
        showToast(`Kayıt eklenemedi: ${error.message}`, true);
    } finally {
        if (saveButton) saveButton.disabled = false;
    }
}

function setPacksMenuOpen(isOpen) {
    if (!starterPacksMenu || !starterPacksToggle) return;
    starterPacksMenu.hidden = !isOpen;
    starterPacksToggle.setAttribute("aria-expanded", String(isOpen));
}

function renderStarterPacksMenu() {
    if (!starterPacksMenu) return;
    starterPacksMenu.replaceChildren();

    const header = document.createElement("div");
    header.className = "packs-menu-header";
    const headerTitle = document.createElement("span");
    headerTitle.textContent = "Tek tıkla MySQL'e ekle";
    const headerHint = document.createElement("span");
    headerHint.textContent = `${STARTER_PACKS.length} paket`;
    header.append(headerTitle, headerHint);
    starterPacksMenu.append(header);

    STARTER_PACKS.forEach(pack => {
        const itemBtn = document.createElement("button");
        itemBtn.type = "button";
        itemBtn.className = "pack-item";
        itemBtn.setAttribute("role", "menuitem");
        itemBtn.disabled = isInstallingPack;

        const top = document.createElement("div");
        top.className = "pack-item-top";
        const nameWrap = document.createElement("span");
        nameWrap.append(createIcon(pack.icon), document.createTextNode(` ${pack.name}`));
        const countPill = document.createElement("span");
        countPill.className = "pack-count-pill";
        countPill.textContent = `${pack.snippets.length} snippet`;
        top.append(nameWrap, countPill);

        const desc = document.createElement("span");
        desc.className = "pack-item-desc";
        desc.textContent = pack.description;

        itemBtn.append(top, desc);
        itemBtn.addEventListener("click", () => installStarterPack(pack));
        starterPacksMenu.append(itemBtn);
    });
}

async function installStarterPack(pack) {
    if (isInstallingPack) return;
    if (roleSelect.value === "viewer") {
        showToast("Viewer rolü hazır paket ekleyemez.", true);
        setPacksMenuOpen(false);
        return;
    }

    isInstallingPack = true;
    renderStarterPacksMenu();
    setPacksMenuOpen(false);

    try {
        const existingList = isFileProtocol()
            ? readAllLocalFallbackSnippets()
            : (await apiRequest("GET")) || [];
        const existingIds = new Set(existingList.map(row => String(row.id || "")));
        const existingTitles = new Set(
            existingList.map(row => String(row.title || "").trim().toLocaleLowerCase("tr"))
        );

        const today = new Date().toISOString().slice(0, 10);
        const scope = workspaceToScope(workspaceSelect.value);
        let added = 0;
        let skipped = 0;

        for (const item of pack.snippets) {
            const normalizedTitle = item.title.trim().toLocaleLowerCase("tr");
            if (existingIds.has(item.id) || existingTitles.has(normalizedTitle)) {
                skipped += 1;
                continue;
            }

            const payload = {
                id: item.id,
                title: item.title,
                language: normalizeLanguage(item.language),
                scope,
                code: item.code,
                created_at: today
            };

            if (isFileProtocol()) {
                saveLocalFallbackSnippet(payload, item.description || "", item.tags || []);
            } else {
                await apiRequest("POST", payload);
            }
            saveMetaEntry(item.id, item.description || "", item.tags || []);
            existingIds.add(item.id);
            existingTitles.add(normalizedTitle);
            added += 1;
        }

        if (added > 0) {
            if (syncChannel) syncChannel.postMessage({ type: "snippets-updated" });
            await loadSnippets();
            const targetLabel = isFileProtocol() ? "yerel depolamaya" : "MySQL'e";
            showToast(
                skipped > 0
                    ? `"${pack.name}": ${added} yeni snippet eklendi, ${skipped} çakışan kayıt atlandı.`
                    : `"${pack.name}" paketi yüklendi (${added} snippet ${targetLabel} eklendi).`
            );
        } else {
            showToast(`"${pack.name}" paketindeki tüm snippet'lar zaten mevcut (çakışma nedeniyle atlandı).`);
        }
    } catch (error) {
        showToast(`Paket yüklenemedi: ${error.message}`, true);
    } finally {
        isInstallingPack = false;
        renderStarterPacksMenu();
    }
}

function exportSnippets() {
    try {
        const data = JSON.stringify(allApiSnippets, null, 2);
        const blob = new Blob([data], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `devsnippet-yedek-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.append(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast(`${allApiSnippets.length} snippet JSON olarak indirildi.`);
    } catch (error) {
        showToast(`Yedekleme başarısız: ${error.message}`, true);
    }
}

async function handleImportFileChange(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (roleSelect.value === "viewer") {
        showToast("Viewer rolü yedek yükleyemez.", true);
        return;
    }

    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
            throw new Error("JSON dosyası geçerli bir snippet listesi içermiyor.");
        }

        const existingList = isFileProtocol()
            ? readAllLocalFallbackSnippets()
            : ((await apiRequest("GET")) || []);
        const existingIds = new Set(existingList.map(row => String(row.id || "")));
        let added = 0;
        let skipped = 0;

        for (const item of parsed) {
            if (!item || !item.title || !item.code) {
                skipped += 1;
                continue;
            }
            const id = String(item.id || `SNP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`).slice(0, 64);
            if (existingIds.has(id)) {
                skipped += 1;
                continue;
            }
            const payload = snippetToApiPayload({ ...item, id });
            if (isFileProtocol()) {
                saveLocalFallbackSnippet(payload, item.description || "", item.tags || []);
            } else {
                await apiRequest("POST", payload);
            }
            if (item.description || (Array.isArray(item.tags) && item.tags.length > 0)) {
                saveMetaEntry(payload.id, item.description || "", item.tags || []);
            }
            existingIds.add(id);
            added += 1;
        }

        if (added > 0 && syncChannel) syncChannel.postMessage({ type: "snippets-updated" });
        await loadSnippets();
        showToast(
            added > 0
                ? `${added} snippet yüklendi${skipped ? `, ${skipped} kayıt atlandı` : ""}.`
                : "Yüklenecek yeni kayıt bulunamadı (tümü zaten mevcut)."
        );
    } catch (error) {
        showToast(`Dosya yüklenemedi: ${error.message}`, true);
    }
}

const importFileInput = document.getElementById("importFile");
if (importFileInput) {
    importFileInput.addEventListener("change", handleImportFileChange);
}

window.exportSnippets = exportSnippets;
window.openAiDrawer = openAiDrawer;
window.closeAiDrawer = closeAiDrawer;
window.filterByLanguage = filterByLanguage;
window.filterSnippets = filterSnippets;
window.openAddModal = openAddModal;
window.closeModal = closeModal;
window.closeFocusModal = closeFocusModal;
window.handleFormSubmit = handleFormSubmit;
window.migrateLocalSnippetsToMySql = async () => {
    try {
        const rows = await apiRequest("GET");
        const serverIds = new Set(Array.isArray(rows) ? rows.map(r => String(r.id || "")) : []);
        const result = await migrateLocalStorageToMySql(serverIds, { force: true });
        if (result.migrated === 0 && result.failed === 0) {
            showToast("Aktarılacak yeni localStorage kaydı bulunamadı.");
        }
        await loadSnippets();
        return result;
    } catch (error) {
        showToast(`Aktarım başarısız: ${error.message}`, true);
        return { skipped: false, migrated: 0, failed: 1, error: error.message };
    }
};

searchInput.addEventListener("input", filterSnippets);
workspaceSelect.addEventListener("change", loadSnippets);
roleSelect.addEventListener("change", () => {
    const isViewer = roleSelect.value === "viewer";
    addSnippetButton.disabled = isViewer;
    addSnippetButton.title = isViewer ? "Viewer rolü snippet ekleyemez." : "";
    document.getElementById("roleMessage").textContent = isViewer
        ? "Viewer: snippet'ları görüntüleyebilir ancak ekleyemez."
        : roleSelect.value === "admin"
            ? "Admin: snippet ekleyebilir, düzenleyebilir ve silebilir."
            : "Developer: snippet ekleyebilir.";
});

window.addEventListener("storage", event => {
    if (event.key === favoriteStorageKey) {
        favoriteIds = readFavorites();
        filterSnippets();
    } else if (event.key === metaStorageKey) {
        loadSnippets();
    }
});

if (syncChannel) {
    syncChannel.addEventListener("message", event => {
        if (event.data && event.data.type === "snippets-updated") {
            loadSnippets();
        }
    });
}

if (starterPacksToggle) {
    starterPacksToggle.addEventListener("click", event => {
        event.stopPropagation();
        setPacksMenuOpen(starterPacksMenu.hidden);
    });
}

document.addEventListener("click", event => {
    if (starterPacksDropdown && !starterPacksDropdown.contains(event.target)) {
        setPacksMenuOpen(false);
    }
});

if (focusSnippetModal) {
    focusSnippetModal.addEventListener("click", event => {
        if (event.target === focusSnippetModal) closeFocusModal();
    });
}

// --- DevSnippet AI Asistan Çekmecesi ---
const aiDrawer = document.getElementById("aiDrawer");
const aiDrawerBackdrop = document.getElementById("aiDrawerBackdrop");
const openAiDrawerBtn = document.getElementById("openAiDrawerBtn");
const closeAiDrawerBtn = document.getElementById("closeAiDrawerBtn");
const aiModeBadge = document.getElementById("aiModeBadge");
const aiFallbackNotice = document.getElementById("aiFallbackNotice");
const aiTabButtons = document.querySelectorAll(".ai-tab-btn[data-ai-tab]");
const aiTabPanels = document.querySelectorAll(".ai-tab-panel");
const aiSnippetSelect = document.getElementById("aiSnippetSelect");
const aiExplainOutput = document.getElementById("aiExplainOutput");
const aiSmartSearchForm = document.getElementById("aiSmartSearchForm");
const aiSmartSearchInput = document.getElementById("aiSmartSearchInput");
const aiSmartSearchResults = document.getElementById("aiSmartSearchResults");
const aiQuickChips = document.getElementById("aiQuickChips");
const aiSettingsForm = document.getElementById("aiSettingsForm");
const aiEndpointInput = document.getElementById("aiEndpointInput");
const aiApiKeyInput = document.getElementById("aiApiKeyInput");
const aiModelInput = document.getElementById("aiModelInput");
const resetAiSettingsBtn = document.getElementById("resetAiSettingsBtn");

function updateAiModeBadge(mode = null, fallbackReason = "") {
    if (!aiModeBadge || !window.DevSnippetAI) return;
    const isRemote = mode ? mode === "remote" : window.DevSnippetAI.hasRemoteConfig();
    aiModeBadge.textContent = isRemote ? "Harici AI Modu" : "Yerel AI Modu";
    aiModeBadge.classList.toggle("is-remote", isRemote);
    aiModeBadge.classList.toggle("is-local", !isRemote);

    if (aiFallbackNotice) {
        if (fallbackReason) {
            aiFallbackNotice.textContent = `Harici API yanıt vermediği için Yerel AI Moduna geçildi: ${fallbackReason}`;
            aiFallbackNotice.hidden = false;
        } else {
            aiFallbackNotice.textContent = "";
            aiFallbackNotice.hidden = true;
        }
    }
}

function switchAiTab(tabName) {
    aiTabButtons.forEach(btn => {
        const isActive = btn.dataset.aiTab === tabName;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
    });
    aiTabPanels.forEach(panel => {
        const isMatch = panel.id === `aiTab-${tabName}`;
        panel.classList.toggle("active", isMatch);
        panel.hidden = !isMatch;
    });
}

function refreshAiSnippetSelector(selectedId = "") {
    if (!aiSnippetSelect) return;
    const previousValue = selectedId || aiSnippetSelect.value;
    aiSnippetSelect.replaceChildren();

    if (allApiSnippets.length === 0) {
        const opt = document.createElement("option");
        opt.value = "";
        opt.textContent = "Henüz kayıtlı snippet yok";
        aiSnippetSelect.append(opt);
        return;
    }

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Bir snippet seçin...";
    aiSnippetSelect.append(placeholder);

    allApiSnippets.forEach(item => {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = `[${languageNames[item.language] || item.language}] ${item.title}`;
        aiSnippetSelect.append(opt);
    });

    if (previousValue && allApiSnippets.some(item => item.id === previousValue)) {
        aiSnippetSelect.value = previousValue;
    }
}

function renderAiExplainResult(snippet, analysis) {
    if (!aiExplainOutput) return;
    aiExplainOutput.replaceChildren();

    // Summary Card
    const summaryCard = document.createElement("div");
    summaryCard.className = "ai-card";
    const summaryHead = document.createElement("div");
    summaryHead.className = "ai-card-title";
    const summaryLeft = document.createElement("span");
    summaryLeft.append(createIcon("fa-solid fa-sparkles"), document.createTextNode(` Özet — ${snippet.title}`));
    const metaTag = document.createElement("span");
    metaTag.className = `lang-tag lang-${analysis.language}`;
    metaTag.textContent = analysis.languageLabel;
    summaryHead.append(summaryLeft, metaTag);

    const summaryText = document.createElement("p");
    summaryText.className = "ai-summary-text";
    summaryText.textContent = analysis.summary;
    summaryCard.append(summaryHead, summaryText);

    if (Array.isArray(analysis.suggestedTags) && analysis.suggestedTags.length > 0) {
        const tagWrap = document.createElement("div");
        tagWrap.className = "snippet-tags";
        tagWrap.style.marginTop = "10px";
        tagWrap.style.marginBottom = "0";
        analysis.suggestedTags.forEach(tag => {
            const chip = document.createElement("span");
            chip.className = "snippet-tag-chip";
            chip.textContent = `#${tag}`;
            tagWrap.append(chip);
        });
        summaryCard.append(tagWrap);
    }
    aiExplainOutput.append(summaryCard);

    // Risk & Error Hints Card
    const riskCard = document.createElement("div");
    riskCard.className = "ai-card";
    const riskHead = document.createElement("div");
    riskHead.className = "ai-card-title";
    riskHead.append(createIcon("fa-solid fa-shield-halved"), document.createTextNode(" Olası Risk & Hata İpuçları"));
    const riskList = document.createElement("div");
    riskList.className = "ai-risk-list";

    (analysis.risks || []).forEach(risk => {
        const level = ["high", "medium", "info"].includes(risk.level) ? risk.level : "info";
        const item = document.createElement("div");
        item.className = `ai-risk-item ai-risk-${level}`;
        const title = document.createElement("strong");
        title.textContent = risk.title;
        const detail = document.createElement("span");
        detail.textContent = risk.detail;
        item.append(title, detail);
        riskList.append(item);
    });
    riskCard.append(riskHead, riskList);
    aiExplainOutput.append(riskCard);

    // Line-by-line Explanation Card
    const linesCard = document.createElement("div");
    linesCard.className = "ai-card";
    const linesHead = document.createElement("div");
    linesHead.className = "ai-card-title";
    linesHead.append(
        createIcon("fa-solid fa-list-ol"),
        document.createTextNode(` Satır Satır Açıklama (${(analysis.lineExplanations || []).length} satır)`)
    );
    const linesList = document.createElement("div");
    linesList.className = "ai-lines-list";

    (analysis.lineExplanations || []).forEach(entry => {
        const row = document.createElement("div");
        row.className = "ai-line-item";
        const codeLine = document.createElement("code");
        codeLine.className = "ai-line-code";
        const numSpan = document.createElement("span");
        numSpan.className = "ai-line-num";
        numSpan.textContent = `${entry.line}:`;
        codeLine.append(numSpan, document.createTextNode(entry.code));

        const exp = document.createElement("div");
        exp.className = "ai-line-exp";
        exp.textContent = entry.explanation;
        row.append(codeLine, exp);
        linesList.append(row);
    });
    linesCard.append(linesHead, linesList);
    aiExplainOutput.append(linesCard);
}

async function runAiExplain(snippet) {
    if (!snippet || !window.DevSnippetAI || !aiExplainOutput) return;
    refreshAiSnippetSelector(snippet.id);

    aiExplainOutput.replaceChildren();
    const loading = document.createElement("p");
    loading.className = "ai-empty-msg";
    loading.textContent = "Kod analiz ediliyor...";
    aiExplainOutput.append(loading);

    const result = await window.DevSnippetAI.explainCode(snippet);
    updateAiModeBadge(result.mode, result.fallbackReason || "");
    renderAiExplainResult(snippet, result);
}

async function runAiSmartSearch(queryText) {
    if (!window.DevSnippetAI || !aiSmartSearchResults) return;
    const query = String(queryText || "").trim();
    if (!query) {
        aiSmartSearchResults.replaceChildren();
        const empty = document.createElement("p");
        empty.className = "ai-empty-msg";
        empty.textContent = "Aramak istediğiniz kavramı yazın (ör. sql select, döngü, api).";
        aiSmartSearchResults.append(empty);
        return;
    }

    aiSmartSearchResults.replaceChildren();
    const loading = document.createElement("p");
    loading.className = "ai-empty-msg";
    loading.textContent = "En alakalı snippet'lar puanlanıyor...";
    aiSmartSearchResults.append(loading);

    const response = await window.DevSnippetAI.smartSearch(query, allApiSnippets);
    updateAiModeBadge(response.mode, response.fallbackReason || "");

    aiSmartSearchResults.replaceChildren();

    if (response.aiNote) {
        const noteCard = document.createElement("div");
        noteCard.className = "ai-card";
        const noteText = document.createElement("p");
        noteText.className = "ai-summary-text";
        noteText.textContent = response.aiNote;
        noteCard.append(noteText);
        aiSmartSearchResults.append(noteCard);
    }

    if (!response.results || response.results.length === 0) {
        const noMatch = document.createElement("p");
        noMatch.className = "ai-empty-msg";
        noMatch.textContent = allApiSnippets.length === 0
            ? "Kütüphanede henüz snippet yok. Önce 'Hazır Paketler'den örnek ekleyebilirsiniz."
            : `"${query}" sorgusuyla eşleşen bir snippet bulunamadı.`;
        aiSmartSearchResults.append(noMatch);
        return;
    }

    response.results.forEach(({ snippet, score, reasons }) => {
        const card = document.createElement("div");
        card.className = "ai-result-card";

        const top = document.createElement("div");
        top.className = "ai-result-top";
        const title = document.createElement("span");
        title.className = "ai-result-title";
        title.textContent = snippet.title;
        const scorePill = document.createElement("span");
        scorePill.className = "ai-score-pill";
        scorePill.textContent = `%${score} eşleşme`;
        top.append(title, scorePill);

        const reasonWrap = document.createElement("div");
        reasonWrap.className = "ai-reason-list";
        const langBadge = document.createElement("span");
        langBadge.className = `lang-tag lang-${snippet.language}`;
        langBadge.textContent = languageNames[snippet.language] || snippet.language;
        reasonWrap.append(langBadge);
        (reasons || []).forEach(r => {
            const tag = document.createElement("span");
            tag.className = "ai-reason-tag";
            tag.textContent = r;
            reasonWrap.append(tag);
        });

        const actions = document.createElement("div");
        actions.className = "ai-result-actions";
        const goBtn = createButton("btn-small", "fa-solid fa-arrow-up-right-from-square", "Karta Git", () => {
            closeAiDrawer();
            focusSharedSnippetById(snippet.id, { openModal: false });
        });
        const expBtn = createButton("btn-small btn-ai", "fa-solid fa-wand-magic-sparkles", "AI Açıkla", () => {
            switchAiTab("explain");
            runAiExplain(snippet);
        });
        actions.append(goBtn, expBtn);

        card.append(top, reasonWrap, actions);
        aiSmartSearchResults.append(card);
    });
}

function loadAiSettingsForm() {
    if (!window.DevSnippetAI || !aiEndpointInput) return;
    const settings = window.DevSnippetAI.getSettings();
    aiEndpointInput.value = settings.endpoint;
    aiApiKeyInput.value = settings.apiKey;
    aiModelInput.value = settings.model;
    updateAiModeBadge();
}

function openAiDrawer(tab = "explain", snippetToExplain = null) {
    if (!aiDrawer) return;
    aiDrawer.classList.add("open");
    aiDrawer.setAttribute("aria-hidden", "false");
    if (aiDrawerBackdrop) aiDrawerBackdrop.classList.add("active");

    refreshAiSnippetSelector(snippetToExplain ? snippetToExplain.id : "");
    loadAiSettingsForm();
    switchAiTab(tab);

    if (tab === "explain" && snippetToExplain) {
        runAiExplain(snippetToExplain);
    } else if (tab === "search" && aiSmartSearchInput) {
        aiSmartSearchInput.focus();
    }
}

function closeAiDrawer() {
    if (!aiDrawer) return;
    aiDrawer.classList.remove("open");
    aiDrawer.setAttribute("aria-hidden", "true");
    if (aiDrawerBackdrop) aiDrawerBackdrop.classList.remove("active");
}

if (openAiDrawerBtn) {
    openAiDrawerBtn.addEventListener("click", () => {
        const defaultTab = allApiSnippets.length > 0 ? "search" : "explain";
        openAiDrawer(defaultTab, null);
    });
}
if (closeAiDrawerBtn) closeAiDrawerBtn.addEventListener("click", closeAiDrawer);
if (aiDrawerBackdrop) aiDrawerBackdrop.addEventListener("click", closeAiDrawer);

aiTabButtons.forEach(btn => {
    btn.addEventListener("click", () => switchAiTab(btn.dataset.aiTab));
});

if (aiSnippetSelect) {
    aiSnippetSelect.addEventListener("change", () => {
        const found = allApiSnippets.find(item => item.id === aiSnippetSelect.value);
        if (found) runAiExplain(found);
    });
}

if (aiSmartSearchForm) {
    aiSmartSearchForm.addEventListener("submit", event => {
        event.preventDefault();
        runAiSmartSearch(aiSmartSearchInput.value);
    });
}

if (aiQuickChips) {
    aiQuickChips.addEventListener("click", event => {
        const chip = event.target.closest(".ai-chip-btn");
        if (!chip) return;
        const q = chip.dataset.query || "";
        if (aiSmartSearchInput) aiSmartSearchInput.value = q;
        runAiSmartSearch(q);
    });
}

if (aiSettingsForm) {
    aiSettingsForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!window.DevSnippetAI) return;
        window.DevSnippetAI.saveSettings({
            endpoint: aiEndpointInput.value,
            apiKey: aiApiKeyInput.value,
            model: aiModelInput.value
        });
        updateAiModeBadge();
        showToast(
            window.DevSnippetAI.hasRemoteConfig()
                ? "Harici AI ayarları kaydedildi (hata durumunda Yerel AI yedeği devrede kalır)."
                : "Ayarlar kaydedildi; Yerel AI Modu aktif."
        );
    });
}

if (resetAiSettingsBtn) {
    resetAiSettingsBtn.addEventListener("click", () => {
        if (!window.DevSnippetAI) return;
        window.DevSnippetAI.clearSettings();
        loadAiSettingsForm();
        showToast("AI ayarları sıfırlandı. Yerel AI Modu aktif.");
    });
}

document.addEventListener("keydown", event => {
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    const isTypingField = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT" || (document.activeElement && document.activeElement.isContentEditable);

    if (event.key === "/" && !isTypingField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
        return;
    }

    if (event.key === "Escape") {
        setPacksMenuOpen(false);
        closeAiDrawer();
        closeFocusModal();
        closeModal("addModal");
        closeModal("historyModal");
    }
});

window.addEventListener("popstate", () => {
    const sharedId = new URLSearchParams(window.location.search).get("id");
    if (sharedId) {
        focusSharedSnippetById(sharedId.trim(), { openModal: true });
    } else {
        closeFocusModal();
    }
});

loadAiSettingsForm();
renderStarterPacksMenu();
loadSnippets();
