const LANGUAGE_NAMES = {
    csharp: "C# / .NET",
    python: "Python",
    sql: "SQL / MySQL",
    javascript: "JavaScript",
    htmlcss: "HTML & CSS"
};

const WORKSPACE_NAMES = {
    personal: "Kişisel",
    team: "Ekip / Takım"
};

const API_URL = "./api.php";
const WORKSPACES = ["personal", "team"];
const SNIPPETS_STORAGE_PREFIX = "devsnippet:snippets";
const FAVORITES_STORAGE_KEY = "devsnippet:favorites";
const META_STORAGE_KEY = "devsnippet:meta";
const MIGRATION_FLAG_KEY = "devsnippet:mysql_migrated_v1";

const SECTION_META = {
    dashboard: {
        title: "Dashboard",
        subtitle: "DevSnippet kütüphanesine ait genel istatistikler ve son hareketler"
    },
    form: {
        title: "Yeni Kayıt Ekle",
        subtitle: "Kütüphaneye yeni bir kod parçacığı ekleyin veya mevcut bir kaydı güncelleyin"
    },
    list: {
        title: "Kayıt Listesi",
        subtitle: "Tüm çalışma alanlarındaki kod parçacıklarını arayın, düzenleyin veya silin"
    }
};

// DOM References
const adminSidebar = document.getElementById("adminSidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navButtons = document.querySelectorAll(".admin-nav-btn[data-section]");
const sections = document.querySelectorAll(".admin-section");

const pageTitleEl = document.getElementById("pageTitle");
const pageSubtitleEl = document.getElementById("pageSubtitle");
const navTotalCountEl = document.getElementById("navTotalCount");
const syncStatusPill = document.getElementById("syncStatusPill");
const adminNotice = document.getElementById("adminNotice");

// Dashboard KPI Elements
const statTotalEl = document.getElementById("statTotal");
const statWorkspaceBreakdownEl = document.getElementById("statWorkspaceBreakdown");
const statLanguagesEl = document.getElementById("statLanguages");
const statLanguagesSubEl = document.getElementById("statLanguagesSub");
const statFavoritesEl = document.getElementById("statFavorites");
const statLatestTitleEl = document.getElementById("statLatestTitle");
const statLatestMetaEl = document.getElementById("statLatestMeta");
const recentTableBody = document.getElementById("recentTableBody");
const recentEmptyState = document.getElementById("recentEmptyState");
const langBreakdownList = document.getElementById("langBreakdownList");

// Form Elements
const adminSnippetForm = document.getElementById("adminSnippetForm");
const formSectionTitle = document.getElementById("formSectionTitle");
const editModeBadge = document.getElementById("editModeBadge");
const editModeIdText = document.getElementById("editModeIdText");
const cancelEditTopBtn = document.getElementById("cancelEditTopBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const submitSnippetBtn = document.getElementById("submitSnippetBtn");
const formErrorSummary = document.getElementById("formErrorSummary");
const formErrorSummaryText = document.getElementById("formErrorSummaryText");

const editSnippetIdInput = document.getElementById("editSnippetId");
const editOriginalWorkspaceInput = document.getElementById("editOriginalWorkspace");
const titleInput = document.getElementById("adminTitle");
const languageInput = document.getElementById("adminLanguage");
const workspaceInput = document.getElementById("adminWorkspace");
const tagsInput = document.getElementById("adminTags");
const descriptionInput = document.getElementById("adminDescription");
const codeInput = document.getElementById("adminCode");

const fieldErrors = {
    title: document.getElementById("errTitle"),
    language: document.getElementById("errLanguage"),
    workspace: document.getElementById("errWorkspace"),
    description: document.getElementById("errDescription"),
    code: document.getElementById("errCode")
};

// Table & Filter Elements
const tableSearchInput = document.getElementById("tableSearchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const tableLangFilter = document.getElementById("tableLangFilter");
const tableWorkspaceFilter = document.getElementById("tableWorkspaceFilter");
const tableResultCount = document.getElementById("tableResultCount");
const snippetsTableBody = document.getElementById("snippetsTableBody");
const tableEmptyState = document.getElementById("tableEmptyState");
const tableEmptyText = document.getElementById("tableEmptyText");

// Delete Modal Elements
const deleteConfirmModal = document.getElementById("deleteConfirmModal");
const deleteTargetIdEl = document.getElementById("deleteTargetId");
const deleteTargetTitleEl = document.getElementById("deleteTargetTitle");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");

// Starter Packs Dropdown Elements
const adminPacksDropdown = document.getElementById("adminPacksDropdown");
const adminPacksToggle = document.getElementById("adminPacksToggle");
const adminPacksMenu = document.getElementById("adminPacksMenu");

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

// Application State
let allSnippets = [];
let favoriteIds = new Set();
let pendingDeleteSnippet = null;
let lastHighlightedId = null;
let isInstallingPack = false;
let noticeTimeout = null;
const syncChannel = typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("devsnippet-sync")
    : null;

// --- Toast Notification ---
function showToast(message, isError = false) {
    adminNotice.textContent = message;
    adminNotice.classList.toggle("notice-error", isError);
    adminNotice.classList.add("visible");
    adminNotice.setAttribute("aria-live", isError ? "assertive" : "polite");
    window.clearTimeout(noticeTimeout);
    noticeTimeout = window.setTimeout(() => {
        adminNotice.classList.remove("visible");
    }, isError ? 4200 : 3000);
}

function setSyncStatus(isConnected, label) {
    if (!syncStatusPill) return;
    syncStatusPill.replaceChildren(
        createIcon(isConnected ? "fa-solid fa-database" : "fa-solid fa-triangle-exclamation"),
        document.createElement("span")
    );
    syncStatusPill.lastChild.textContent = label;
    if (isConnected) {
        syncStatusPill.style.backgroundColor = "rgba(22, 101, 52, 0.2)";
        syncStatusPill.style.borderColor = "rgba(34, 197, 94, 0.3)";
        syncStatusPill.style.color = "#86efac";
    } else {
        syncStatusPill.style.backgroundColor = "rgba(127, 29, 29, 0.35)";
        syncStatusPill.style.borderColor = "rgba(239, 68, 68, 0.45)";
        syncStatusPill.style.color = "#fca5a5";
    }
}

// --- Mapping & Metadata Helpers ---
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
    if (Object.hasOwn(LANGUAGE_NAMES, raw)) return raw;
    if (raw.includes("c#") || raw.includes("csharp") || raw.includes(".net")) return "csharp";
    if (raw.includes("py")) return "python";
    if (raw.includes("sql")) return "sql";
    if (raw.includes("html") || raw.includes("css")) return "htmlcss";
    if (raw.includes("js") || raw.includes("javascript")) return "javascript";
    return "javascript";
}

function normalizeTags(tags) {
    if (Array.isArray(tags)) {
        return [...new Set(tags.map(tag => String(tag).trim()).filter(Boolean))];
    }
    if (typeof tags === "string") {
        return [...new Set(tags.split(",").map(tag => tag.trim()).filter(Boolean))];
    }
    return [];
}

function readMetaMap() {
    try {
        const raw = localStorage.getItem(META_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function saveMetaEntry(id, description, tags, createdAt = Date.now()) {
    try {
        const meta = readMetaMap();
        meta[id] = {
            description: typeof description === "string" ? description.trim() : "",
            tags: normalizeTags(tags),
            createdAt: typeof createdAt === "number" ? createdAt : Date.now()
        };
        localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
    } catch (error) {
        console.warn("Ek meta bilgisi kaydedilemedi:", error);
    }
}

function deleteMetaEntry(id) {
    try {
        const meta = readMetaMap();
        if (Object.hasOwn(meta, id)) {
            delete meta[id];
            localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
        }
    } catch (error) {
        console.warn("Ek meta bilgisi silinemedi:", error);
    }
}

function apiRowToSnippet(row, index = 0, metaMap = readMetaMap()) {
    const id = String(row.id || "");
    const meta = metaMap[id] || {};
    const date = typeof row.created_at === "string" && row.created_at
        ? row.created_at.slice(0, 10)
        : new Date().toISOString().slice(0, 10);
    const scope = row.scope || "Kişisel";

    return {
        id,
        title: String(row.title || "").trim(),
        language: normalizeLanguage(row.language),
        scope,
        workspace: scopeToWorkspace(scope),
        description: typeof row.description === "string" ? row.description.trim() : (meta.description || ""),
        tags: normalizeTags(row.tags !== undefined ? row.tags : meta.tags),
        code: typeof row.code === "string" ? row.code : "",
        date,
        created_at: date,
        createdAt: typeof meta.createdAt === "number" ? meta.createdAt : 0,
        _orderIndex: index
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

// --- API Request Layer (./api.php) ---
async function apiRequest(method = "GET", payload = null, query = "") {
    if (window.location.protocol === "file:") {
        throw new Error("Veritabanı API'si (./api.php) file:// üzerinden çalışmaz. Lütfen paneli XAMPP üzerinden (http://localhost/devsnippet/admin.html) açın.");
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
        throw new Error("API sunucusuna (./api.php) ulaşılamadı. XAMPP Apache ve MySQL servislerinin çalıştığından emin olun.");
    }

    const rawText = await response.text();
    if (rawText.trim().startsWith("<?php")) {
        throw new Error("Sunucu ./api.php dosyasını PHP olarak çalıştırmıyor. Sayfayı XAMPP Apache üzerinden açın.");
    }

    let data = null;
    if (rawText.trim()) {
        try {
            data = JSON.parse(rawText);
        } catch {
            throw new Error(`API geçersiz JSON yanıtı döndürdü (HTTP ${response.status}). Veritabanı ayarlarını kontrol edin.`);
        }
    }

    if (!response.ok || (data && !Array.isArray(data) && data.ok === false)) {
        const detail = data && (data.error || data.message || data.detail);
        throw new Error(detail ? `API hatası: ${detail}` : `Sunucu ${response.status} hatası döndürdü.`);
    }

    return data;
}

// --- Favorites & Legacy localStorage Backup/Migration ---
function getWorkspaceKey(workspace) {
    return `${SNIPPETS_STORAGE_PREFIX}:${workspace}`;
}

function readFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
        if (!raw) return new Set();
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return new Set();
        return new Set(parsed.filter(id => typeof id === "string"));
    } catch (error) {
        console.error("Favoriler okunamadı:", error);
        return new Set();
    }
}

function saveFavorites() {
    try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...favoriteIds]));
    } catch (error) {
        console.error("Favoriler güncellenemedi:", error);
    }
}

function readLegacyLocalSnippets() {
    const legacyItems = [];
    const seenIds = new Set();

    WORKSPACES.forEach(workspace => {
        try {
            const raw = localStorage.getItem(getWorkspaceKey(workspace));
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
            console.warn(`${workspace} eski localStorage verisi okunamadı:`, error);
        }
    });

    return legacyItems;
}

async function migrateLocalStorageToMySql(existingServerIds = new Set(), options = {}) {
    const force = Boolean(options.force);
    if (!force && localStorage.getItem(MIGRATION_FLAG_KEY) === "1") {
        return { skipped: true, migrated: 0, failed: 0 };
    }

    const legacyItems = readLegacyLocalSnippets();
    if (legacyItems.length === 0) {
        localStorage.setItem(MIGRATION_FLAG_KEY, "1");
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
                saveMetaEntry(payload.id, item.description || "", item.tags || [], item.createdAt || Date.now());
            }
            existingServerIds.add(payload.id);
            migrated += 1;
        } catch (error) {
            console.warn(`Eski kayıt (${item.id}) MySQL'e aktarılamadı:`, error);
            failed += 1;
        }
    }

    if (failed === 0) {
        localStorage.setItem(MIGRATION_FLAG_KEY, "1");
    }

    if (migrated > 0) {
        showToast(`Tarayıcıdaki ${migrated} eski localStorage kaydı tek seferlik MySQL veritabanına aktarıldı.`);
    } else if (failed > 0) {
        showToast(`${failed} eski kayıt MySQL'e aktarılırken hata oluştu.`, true);
    }

    return { skipped: false, migrated, failed };
}

function generateUniqueId() {
    const existingIds = new Set(allSnippets.map(item => item.id));
    let maxNumber = 1000;
    allSnippets.forEach(item => {
        const match = /^SNP-(\d+)$/.exec(item.id);
        if (match) {
            const num = Number.parseInt(match[1], 10);
            if (num > maxNumber) maxNumber = num;
        }
    });

    let candidateNumber = maxNumber + 1;
    let candidateId = `SNP-${candidateNumber}`;
    while (existingIds.has(candidateId)) {
        candidateNumber += 1;
        candidateId = `SNP-${candidateNumber}`;
    }
    return candidateId;
}

function getSortedByRecency(list) {
    return [...list].sort((a, b) => {
        const dateCmp = (b.date || "").localeCompare(a.date || "");
        if (dateCmp !== 0) return dateCmp;

        const timeA = a.createdAt || 0;
        const timeB = b.createdAt || 0;
        if (timeA !== timeB) return timeB - timeA;

        return (a._orderIndex || 0) - (b._orderIndex || 0);
    });
}

function broadcastUpdate() {
    if (syncChannel) {
        syncChannel.postMessage({ type: "snippets-updated" });
    }
}

function isFileProtocol() {
    return window.location.protocol === "file:";
}

function readAllLocalFallbackSnippets() {
    const metaMap = readMetaMap();
    return readLegacyLocalSnippets().map((item, idx) => {
        const normalized = apiRowToSnippet({
            id: item.id,
            title: item.title,
            language: item.language,
            scope: item.scope || workspaceToScope(item.workspace),
            code: item.code,
            created_at: item.created_at || item.date
        }, idx, metaMap);
        if (!normalized.description && item.description) normalized.description = item.description;
        if (normalized.tags.length === 0 && Array.isArray(item.tags)) normalized.tags = normalizeTags(item.tags);
        return normalized;
    });
}

function saveLocalFallbackSnippet(payload, description = "", tags = [], oldWorkspace = "") {
    const workspace = scopeToWorkspace(payload.scope);
    if (oldWorkspace && oldWorkspace !== workspace) {
        const oldKey = getWorkspaceKey(oldWorkspace);
        try {
            const oldList = JSON.parse(localStorage.getItem(oldKey) || "[]");
            if (Array.isArray(oldList)) {
                localStorage.setItem(oldKey, JSON.stringify(oldList.filter(i => i.id !== payload.id)));
            }
        } catch {
            // Ignore malformed legacy entry
        }
    }

    const key = getWorkspaceKey(workspace);
    let list = [];
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || "[]");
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
        tags: normalizeTags(tags),
        code: payload.code,
        date: payload.created_at,
        created_at: payload.created_at
    };
    const idx = list.findIndex(item => item.id === record.id);
    if (idx === -1) list.push(record);
    else list[idx] = record;
    localStorage.setItem(key, JSON.stringify(list));
}

function deleteLocalFallbackSnippet(snippetId) {
    WORKSPACES.forEach(ws => {
        const key = getWorkspaceKey(ws);
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || "[]");
            if (Array.isArray(parsed)) {
                const filtered = parsed.filter(item => item.id !== snippetId);
                if (filtered.length !== parsed.length) {
                    localStorage.setItem(key, JSON.stringify(filtered));
                }
            }
        } catch {
            // Ignore
        }
    });
}

// --- Load All Snippets from ./api.php (GET) ---
async function loadSnippetsFromApi() {
    favoriteIds = readFavorites();
    if (isFileProtocol()) {
        allSnippets = readAllLocalFallbackSnippets();
        setSyncStatus(true, "Yerel Mod (file://)");
        renderAll();
        return;
    }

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
        allSnippets = rows.map((row, idx) => apiRowToSnippet(row, idx, metaMap));
        setSyncStatus(true, "MySQL Bağlı (./api.php)");
        renderAll();
    } catch (error) {
        allSnippets = [];
        setSyncStatus(false, "API Bağlantı Hatası");
        renderAll();
        showToast(error.message, true);
    }
}

// --- Navigation & Section Switching ---
function switchSection(sectionName, options = {}) {
    navButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.section === sectionName);
    });
    sections.forEach(sec => {
        sec.classList.toggle("active", sec.id === `section-${sectionName}`);
    });

    const meta = SECTION_META[sectionName] || SECTION_META.dashboard;
    if (sectionName === "form" && editSnippetIdInput.value) {
        pageTitleEl.textContent = "Kayıt Düzenle";
        pageSubtitleEl.textContent = `${editSnippetIdInput.value} kimlikli kod parçacığını güncelliyorsunuz`;
    } else {
        pageTitleEl.textContent = meta.title;
        pageSubtitleEl.textContent = meta.subtitle;
    }

    if (options.closeMobile !== false) {
        closeMobileSidebar();
    }
}

function openMobileSidebar() {
    adminSidebar.classList.add("open");
    sidebarBackdrop.classList.add("active");
}

function closeMobileSidebar() {
    adminSidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("active");
}

// --- Rendering Helpers (DOM-safe) ---
function createIcon(className) {
    const icon = document.createElement("i");
    icon.className = className;
    icon.setAttribute("aria-hidden", "true");
    return icon;
}

function createLangBadge(language) {
    const badge = document.createElement("span");
    badge.className = `lang-tag lang-${language}`;
    badge.textContent = LANGUAGE_NAMES[language] || language;
    return badge;
}

function createWorkspaceBadge(workspace) {
    const badge = document.createElement("span");
    badge.className = `workspace-badge workspace-${workspace}`;
    const iconClass = workspace === "team" ? "fa-solid fa-people-group" : "fa-solid fa-user";
    badge.append(createIcon(iconClass), document.createTextNode(` ${WORKSPACE_NAMES[workspace] || workspace}`));
    return badge;
}

function createActionButtons(snippet) {
    const wrap = document.createElement("div");
    wrap.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-small btn-edit";
    editBtn.title = "Kaydı düzenle";
    editBtn.append(createIcon("fa-solid fa-pen-to-square"), document.createTextNode(" Düzenle"));
    editBtn.addEventListener("click", () => startEditSnippet(snippet.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-small btn-danger";
    deleteBtn.title = "Kaydı sil";
    deleteBtn.append(createIcon("fa-solid fa-trash-can"), document.createTextNode(" Sil"));
    deleteBtn.addEventListener("click", () => openDeleteModal(snippet));

    wrap.append(editBtn, deleteBtn);
    return wrap;
}

// --- 1. Dashboard Rendering ---
function renderDashboard() {
    const totalCount = allSnippets.length;
    const personalCount = allSnippets.filter(s => s.workspace === "personal").length;
    const teamCount = allSnippets.filter(s => s.workspace === "team").length;

    const usedLanguages = new Set(allSnippets.map(s => s.language));
    const totalSupportedLanguages = Object.keys(LANGUAGE_NAMES).length;

    const existingIdSet = new Set(allSnippets.map(s => s.id));
    const activeFavoritesCount = [...favoriteIds].filter(id => existingIdSet.has(id)).length;

    const sortedRecent = getSortedByRecency(allSnippets);
    const latest = sortedRecent[0] || null;

    navTotalCountEl.textContent = String(totalCount);
    statTotalEl.textContent = String(totalCount);
    statWorkspaceBreakdownEl.textContent = `Kişisel: ${personalCount} • Ekip: ${teamCount}`;

    statLanguagesEl.textContent = String(usedLanguages.size);
    statLanguagesSubEl.textContent = `${totalSupportedLanguages} desteklenen kategoriden aktif`;

    statFavoritesEl.textContent = String(activeFavoritesCount);

    if (latest) {
        statLatestTitleEl.textContent = latest.title;
        statLatestTitleEl.title = latest.title;
        statLatestMetaEl.textContent = `${LANGUAGE_NAMES[latest.language] || latest.language} • ${latest.date}`;
    } else {
        statLatestTitleEl.textContent = "Henüz kayıt yok";
        statLatestTitleEl.title = "";
        statLatestMetaEl.textContent = "Yeni kayıt ekleyerek başlayın";
    }

    const recentItems = sortedRecent.slice(0, 5);
    recentTableBody.replaceChildren();
    recentEmptyState.hidden = recentItems.length > 0;

    recentItems.forEach(snippet => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        const idBadge = document.createElement("span");
        idBadge.className = "id-badge";
        idBadge.textContent = snippet.id;
        idBadge.title = snippet.id;
        idCell.append(idBadge);

        const titleCell = document.createElement("td");
        const titleStrong = document.createElement("strong");
        titleStrong.textContent = snippet.title;
        titleCell.append(titleStrong);

        const langCell = document.createElement("td");
        langCell.append(createLangBadge(snippet.language));

        const wsCell = document.createElement("td");
        wsCell.append(createWorkspaceBadge(snippet.workspace));

        const dateCell = document.createElement("td");
        dateCell.className = "date-cell";
        dateCell.textContent = snippet.date;

        const actionCell = document.createElement("td");
        actionCell.className = "text-right";
        actionCell.append(createActionButtons(snippet));

        row.append(idCell, titleCell, langCell, wsCell, dateCell, actionCell);
        recentTableBody.append(row);
    });

    langBreakdownList.replaceChildren();
    Object.entries(LANGUAGE_NAMES).forEach(([langKey, langLabel]) => {
        const count = allSnippets.filter(s => s.language === langKey).length;
        const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;

        const item = document.createElement("div");
        item.className = "lang-bar-item";

        const header = document.createElement("div");
        header.className = "lang-bar-header";
        const nameSpan = document.createElement("span");
        nameSpan.className = "lang-bar-name";
        nameSpan.textContent = langLabel;
        const countSpan = document.createElement("span");
        countSpan.className = "lang-bar-count";
        countSpan.textContent = `${count} kayıt (%${pct})`;
        header.append(nameSpan, countSpan);

        const track = document.createElement("div");
        track.className = "lang-bar-track";
        const fill = document.createElement("div");
        fill.className = `lang-bar-fill fill-${langKey}`;
        fill.style.width = `${pct}%`;
        track.append(fill);

        item.append(header, track);
        langBreakdownList.append(item);
    });
}

// --- 3. Full Table Rendering & Instant Search ---
function renderSnippetsTable() {
    const searchTerm = tableSearchInput.value.trim().toLocaleLowerCase("tr");
    const selectedLang = tableLangFilter.value;
    const selectedWorkspace = tableWorkspaceFilter.value;

    clearSearchBtn.hidden = searchTerm.length === 0;

    const filtered = getSortedByRecency(allSnippets).filter(snippet => {
        if (selectedLang !== "all" && snippet.language !== selectedLang) return false;
        if (selectedWorkspace !== "all" && snippet.workspace !== selectedWorkspace) return false;

        if (!searchTerm) return true;

        const searchable = [
            snippet.id,
            snippet.title,
            snippet.language,
            LANGUAGE_NAMES[snippet.language] || "",
            WORKSPACE_NAMES[snippet.workspace] || "",
            snippet.scope || "",
            snippet.description,
            snippet.tags.join(" ")
        ].join(" ").toLocaleLowerCase("tr");

        return searchable.includes(searchTerm);
    });

    tableResultCount.textContent = allSnippets.length === filtered.length
        ? `Toplam ${filtered.length} kayıt listeleniyor`
        : `${allSnippets.length} kayıttan ${filtered.length} tanesi gösteriliyor`;

    snippetsTableBody.replaceChildren();
    tableEmptyState.hidden = filtered.length > 0;

    if (filtered.length === 0) {
        tableEmptyText.textContent = allSnippets.length === 0
            ? "Henüz kayıtlı snippet bulunmuyor. 'Yeni Kayıt Ekle' ile ilk kaydınızı oluşturabilirsiniz."
            : "Arama veya filtre kriterlerinize uygun kayıt bulunamadı.";
        return;
    }

    filtered.forEach(snippet => {
        const row = document.createElement("tr");
        if (lastHighlightedId && snippet.id === lastHighlightedId) {
            row.classList.add("row-highlight");
        }

        const idCell = document.createElement("td");
        const idBadge = document.createElement("span");
        idBadge.className = "id-badge";
        idBadge.textContent = snippet.id;
        idBadge.title = snippet.id;
        idCell.append(idBadge);

        const titleCell = document.createElement("td");
        const titleBox = document.createElement("div");
        titleBox.className = "title-cell";

        const titleTop = document.createElement("div");
        titleTop.className = "title-cell-top";
        const titleText = document.createElement("span");
        titleText.textContent = snippet.title;
        titleTop.append(titleText);

        if (favoriteIds.has(snippet.id)) {
            const favIcon = createIcon("fa-solid fa-heart fav-indicator");
            favIcon.title = "Favorilerde";
            titleTop.append(favIcon);
        }
        titleBox.append(titleTop);

        if (snippet.description) {
            const desc = document.createElement("span");
            desc.className = "desc-preview";
            desc.textContent = snippet.description;
            desc.title = snippet.description;
            titleBox.append(desc);
        }

        if (snippet.tags.length > 0) {
            const tagList = document.createElement("div");
            tagList.className = "tag-list";
            snippet.tags.forEach(tag => {
                const chip = document.createElement("span");
                chip.className = "tag-chip";
                chip.textContent = `#${tag}`;
                tagList.append(chip);
            });
            titleBox.append(tagList);
        }
        titleCell.append(titleBox);

        const langCell = document.createElement("td");
        langCell.append(createLangBadge(snippet.language));

        const wsCell = document.createElement("td");
        wsCell.append(createWorkspaceBadge(snippet.workspace));

        const dateCell = document.createElement("td");
        dateCell.className = "date-cell";
        dateCell.textContent = snippet.date;

        const actionsCell = document.createElement("td");
        actionsCell.className = "text-right";
        actionsCell.append(createActionButtons(snippet));

        row.append(idCell, titleCell, langCell, wsCell, dateCell, actionsCell);
        snippetsTableBody.append(row);
    });

    lastHighlightedId = null;
}

function renderAll() {
    renderDashboard();
    renderSnippetsTable();
}

// --- 2 & 4. Form Validation, Create (POST) & Update (PUT) ---
function clearFieldError(inputEl, errorKey) {
    inputEl.classList.remove("is-invalid");
    if (fieldErrors[errorKey]) {
        fieldErrors[errorKey].textContent = "";
    }
}

function clearAllValidationErrors() {
    clearFieldError(titleInput, "title");
    clearFieldError(languageInput, "language");
    clearFieldError(workspaceInput, "workspace");
    clearFieldError(descriptionInput, "description");
    clearFieldError(codeInput, "code");
    formErrorSummary.hidden = true;
    formErrorSummaryText.textContent = "";
}

function validateForm() {
    clearAllValidationErrors();
    const errors = [];
    let firstInvalidInput = null;

    const markInvalid = (inputEl, key, message) => {
        inputEl.classList.add("is-invalid");
        if (fieldErrors[key]) fieldErrors[key].textContent = message;
        errors.push(message);
        if (!firstInvalidInput) firstInvalidInput = inputEl;
    };

    const titleVal = titleInput.value.trim();
    if (!titleVal) {
        markInvalid(titleInput, "title", "Başlık alanı zorunludur ve boş bırakılamaz.");
    } else if (titleVal.length > 120) {
        markInvalid(titleInput, "title", "Başlık en fazla 120 karakter olabilir.");
    }

    const langVal = languageInput.value;
    if (!langVal || !Object.hasOwn(LANGUAGE_NAMES, langVal)) {
        markInvalid(languageInput, "language", "Lütfen geçerli bir dil / kategori seçin.");
    }

    const wsVal = workspaceInput.value;
    if (!WORKSPACES.includes(wsVal)) {
        markInvalid(workspaceInput, "workspace", "Lütfen geçerli bir çalışma alanı seçin.");
    }

    const descVal = descriptionInput.value.trim();
    if (descVal.length > 500) {
        markInvalid(descriptionInput, "description", "Açıklama en fazla 500 karakter olabilir.");
    }

    const codeVal = codeInput.value;
    if (!codeVal.trim()) {
        markInvalid(codeInput, "code", "Kod içeriği alanı zorunludur ve boş bırakılamaz.");
    }

    if (errors.length > 0) {
        formErrorSummaryText.textContent = `Lütfen zorunlu alanları eksiksiz doldurun (${errors.length} hata bulundu).`;
        formErrorSummary.hidden = false;
        showToast("Formda eksik veya hatalı alanlar var.", true);
        if (firstInvalidInput) firstInvalidInput.focus();
        return false;
    }

    return true;
}

function exitEditMode(resetFields = true) {
    editSnippetIdInput.value = "";
    editOriginalWorkspaceInput.value = "";
    editModeBadge.hidden = true;
    cancelEditTopBtn.hidden = true;
    cancelEditBtn.hidden = true;
    formSectionTitle.replaceChildren(
        createIcon("fa-solid fa-code-commit"),
        document.createTextNode(" Yeni Snippet Ekle")
    );
    submitSnippetBtn.replaceChildren(
        createIcon("fa-solid fa-floppy-disk"),
        document.createTextNode(" Kaydet")
    );

    if (resetFields) {
        adminSnippetForm.reset();
        workspaceInput.value = "personal";
    }
    clearAllValidationErrors();
}

function startEditSnippet(snippetId) {
    const target = allSnippets.find(item => item.id === snippetId);
    if (!target) {
        showToast("Düzenlenecek kayıt bulunamadı.", true);
        return;
    }

    clearAllValidationErrors();
    editSnippetIdInput.value = target.id;
    editOriginalWorkspaceInput.value = target.workspace;

    titleInput.value = target.title;
    languageInput.value = target.language;
    workspaceInput.value = target.workspace;
    tagsInput.value = target.tags.join(", ");
    descriptionInput.value = target.description;
    codeInput.value = target.code;

    editModeIdText.textContent = target.id;
    editModeBadge.hidden = false;
    cancelEditTopBtn.hidden = false;
    cancelEditBtn.hidden = false;

    formSectionTitle.replaceChildren(
        createIcon("fa-solid fa-pen-to-square"),
        document.createTextNode(" Snippet Kaydını Düzenle")
    );
    submitSnippetBtn.replaceChildren(
        createIcon("fa-solid fa-check"),
        document.createTextNode(" Güncelle / Kaydet")
    );

    switchSection("form");
    titleInput.focus();
}

async function handleFormSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const editingId = editSnippetIdInput.value.trim();
    const today = new Date().toISOString().slice(0, 10);
    const now = Date.now();

    const title = titleInput.value.trim();
    const language = languageInput.value;
    const workspace = workspaceInput.value;
    const tags = normalizeTags(tagsInput.value);
    const description = descriptionInput.value.trim();
    const code = codeInput.value;

    submitSnippetBtn.disabled = true;

    try {
        if (editingId) {
            const existing = allSnippets.find(item => item.id === editingId);
            const payload = {
                id: editingId,
                title,
                language,
                scope: workspaceToScope(workspace),
                code,
                created_at: existing ? existing.date : today
            };

            if (isFileProtocol()) {
                saveLocalFallbackSnippet(payload, description, tags, editOriginalWorkspaceInput.value);
            } else {
                await apiRequest("PUT", payload);
            }
            saveMetaEntry(editingId, description, tags, existing && existing.createdAt ? existing.createdAt : now);

            lastHighlightedId = editingId;
            exitEditMode(true);
            broadcastUpdate();
            await loadSnippetsFromApi();
            switchSection("list");
            showToast(
                isFileProtocol()
                    ? `"${title}" kaydı yerel depolamada güncellendi.`
                    : `"${title}" kaydı MySQL veritabanında güncellendi.`
            );
        } else {
            const newId = generateUniqueId();
            const payload = {
                id: newId,
                title,
                language,
                scope: workspaceToScope(workspace),
                code,
                created_at: today
            };

            if (isFileProtocol()) {
                saveLocalFallbackSnippet(payload, description, tags);
            } else {
                await apiRequest("POST", payload);
            }
            saveMetaEntry(newId, description, tags, now);

            lastHighlightedId = newId;
            exitEditMode(true);
            broadcastUpdate();
            await loadSnippetsFromApi();
            switchSection("list");
            showToast(
                isFileProtocol()
                    ? `Yeni kayıt (${newId}) yerel depolamaya eklendi.`
                    : `Yeni kayıt (${newId}) MySQL veritabanına eklendi.`
            );
        }
    } catch (error) {
        formErrorSummaryText.textContent = error.message;
        formErrorSummary.hidden = false;
        showToast(error.message, true);
    } finally {
        submitSnippetBtn.disabled = false;
    }
}

// --- 5. Delete Confirmation & Execution (DELETE) ---
function openDeleteModal(snippet) {
    pendingDeleteSnippet = snippet;
    deleteTargetIdEl.textContent = snippet.id;
    deleteTargetTitleEl.textContent = snippet.title;
    deleteConfirmModal.classList.add("active");
    confirmDeleteBtn.focus();
}

function closeDeleteModal() {
    pendingDeleteSnippet = null;
    deleteConfirmModal.classList.remove("active");
}

async function confirmDeleteSnippet() {
    if (!pendingDeleteSnippet) return;
    const target = pendingDeleteSnippet;

    confirmDeleteBtn.disabled = true;
    try {
        if (isFileProtocol()) {
            deleteLocalFallbackSnippet(target.id);
        } else {
            await apiRequest("DELETE", null, `?id=${encodeURIComponent(target.id)}`);
        }

        if (favoriteIds.has(target.id)) {
            favoriteIds.delete(target.id);
            saveFavorites();
        }
        deleteMetaEntry(target.id);

        if (editSnippetIdInput.value === target.id) {
            exitEditMode(true);
        }

        closeDeleteModal();
        broadcastUpdate();
        await loadSnippetsFromApi();
        showToast(
            isFileProtocol()
                ? `"${target.title}" (${target.id}) yerel depolamadan silindi.`
                : `"${target.title}" (${target.id}) MySQL veritabanından silindi.`
        );
    } catch (error) {
        showToast(`Silme başarısız: ${error.message}`, true);
    } finally {
        confirmDeleteBtn.disabled = false;
    }
}

// --- Event Listeners ---
navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const targetSection = btn.dataset.section;
        if (targetSection === "form" && !editSnippetIdInput.value) {
            clearAllValidationErrors();
        }
        switchSection(targetSection);
    });
});

document.getElementById("topbarNewBtn").addEventListener("click", () => {
    exitEditMode(true);
    switchSection("form");
    titleInput.focus();
});

document.getElementById("viewAllRecordsBtn").addEventListener("click", () => {
    switchSection("list");
});

document.getElementById("emptyAddBtn").addEventListener("click", () => {
    exitEditMode(true);
    switchSection("form");
    titleInput.focus();
});

document.getElementById("listAddBtn").addEventListener("click", () => {
    exitEditMode(true);
    switchSection("form");
    titleInput.focus();
});

mobileMenuBtn.addEventListener("click", () => {
    if (adminSidebar.classList.contains("open")) {
        closeMobileSidebar();
    } else {
        openMobileSidebar();
    }
});

sidebarBackdrop.addEventListener("click", closeMobileSidebar);

adminSnippetForm.addEventListener("submit", handleFormSubmit);

resetFormBtn.addEventListener("click", () => {
    if (editSnippetIdInput.value) {
        startEditSnippet(editSnippetIdInput.value);
        showToast("Değişiklikler kaydın mevcut değerlerine sıfırlandı.");
    } else {
        adminSnippetForm.reset();
        workspaceInput.value = "personal";
        clearAllValidationErrors();
    }
});

cancelEditBtn.addEventListener("click", () => {
    exitEditMode(true);
    switchSection("list");
    showToast("Düzenleme iptal edildi.");
});

cancelEditTopBtn.addEventListener("click", () => {
    exitEditMode(true);
    switchSection("list");
    showToast("Düzenleme iptal edildi.");
});

titleInput.addEventListener("input", () => clearFieldError(titleInput, "title"));
languageInput.addEventListener("change", () => clearFieldError(languageInput, "language"));
workspaceInput.addEventListener("change", () => clearFieldError(workspaceInput, "workspace"));
descriptionInput.addEventListener("input", () => clearFieldError(descriptionInput, "description"));
codeInput.addEventListener("input", () => clearFieldError(codeInput, "code"));

tableSearchInput.addEventListener("input", renderSnippetsTable);
tableLangFilter.addEventListener("change", renderSnippetsTable);
tableWorkspaceFilter.addEventListener("change", renderSnippetsTable);
clearSearchBtn.addEventListener("click", () => {
    tableSearchInput.value = "";
    renderSnippetsTable();
    tableSearchInput.focus();
});

confirmDeleteBtn.addEventListener("click", confirmDeleteSnippet);
cancelDeleteBtn.addEventListener("click", closeDeleteModal);
closeDeleteModalBtn.addEventListener("click", closeDeleteModal);
deleteConfirmModal.addEventListener("click", event => {
    if (event.target === deleteConfirmModal) closeDeleteModal();
});
function setAdminPacksMenuOpen(isOpen) {
    if (!adminPacksMenu || !adminPacksToggle) return;
    adminPacksMenu.hidden = !isOpen;
    adminPacksToggle.setAttribute("aria-expanded", String(isOpen));
}

function renderAdminPacksMenu() {
    if (!adminPacksMenu) return;
    adminPacksMenu.replaceChildren();

    const header = document.createElement("div");
    header.className = "packs-menu-header";
    const headerTitle = document.createElement("span");
    headerTitle.textContent = "Tek tıkla MySQL'e ekle";
    const headerHint = document.createElement("span");
    headerHint.textContent = `${STARTER_PACKS.length} paket`;
    header.append(headerTitle, headerHint);
    adminPacksMenu.append(header);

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
        adminPacksMenu.append(itemBtn);
    });
}

async function installStarterPack(pack) {
    if (isInstallingPack) return;
    isInstallingPack = true;
    renderAdminPacksMenu();
    setAdminPacksMenuOpen(false);

    try {
        const existingList = isFileProtocol()
            ? readAllLocalFallbackSnippets()
            : ((await apiRequest("GET")) || []);
        const existingIds = new Set(existingList.map(row => String(row.id || "")));
        const existingTitles = new Set(
            existingList.map(row => String(row.title || "").trim().toLocaleLowerCase("tr"))
        );

        const today = new Date().toISOString().slice(0, 10);
        const targetWorkspace = tableWorkspaceFilter && tableWorkspaceFilter.value === "team" ? "team" : "personal";
        const scope = workspaceToScope(targetWorkspace);
        let added = 0;
        let skipped = 0;
        let lastAddedId = null;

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
            saveMetaEntry(item.id, item.description || "", item.tags || [], Date.now() + added);
            existingIds.add(item.id);
            existingTitles.add(normalizedTitle);
            lastAddedId = item.id;
            added += 1;
        }

        if (added > 0) {
            lastHighlightedId = lastAddedId;
            broadcastUpdate();
            await loadSnippetsFromApi();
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
        renderAdminPacksMenu();
    }
}

if (adminPacksToggle) {
    adminPacksToggle.addEventListener("click", event => {
        event.stopPropagation();
        setAdminPacksMenuOpen(adminPacksMenu.hidden);
    });
}

document.addEventListener("click", event => {
    if (adminPacksDropdown && !adminPacksDropdown.contains(event.target)) {
        setAdminPacksMenuOpen(false);
    }
});

document.addEventListener("keydown", event => {
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    const isTypingField = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT" || (document.activeElement && document.activeElement.isContentEditable);

    if (event.key === "/" && !isTypingField && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        switchSection("list");
        tableSearchInput.focus();
        tableSearchInput.select();
        return;
    }

    if (event.key === "Escape") {
        setAdminPacksMenuOpen(false);
        if (deleteConfirmModal.classList.contains("active")) {
            closeDeleteModal();
        }
    }
});

window.addEventListener("storage", event => {
    if (event.key === FAVORITES_STORAGE_KEY) {
        favoriteIds = readFavorites();
        renderAll();
    } else if (event.key === META_STORAGE_KEY) {
        loadSnippetsFromApi();
    }
});

if (syncChannel) {
    syncChannel.addEventListener("message", event => {
        if (event.data && event.data.type === "snippets-updated") {
            loadSnippetsFromApi();
        }
    });
}

window.migrateLocalSnippetsToMySql = async () => {
    try {
        const rows = await apiRequest("GET");
        const serverIds = new Set(Array.isArray(rows) ? rows.map(r => String(r.id || "")) : []);
        const result = await migrateLocalStorageToMySql(serverIds, { force: true });
        if (result.migrated === 0 && result.failed === 0) {
            showToast("Aktarılacak yeni localStorage kaydı bulunamadı.");
        }
        await loadSnippetsFromApi();
        return result;
    } catch (error) {
        showToast(`Aktarım başarısız: ${error.message}`, true);
        return { skipped: false, migrated: 0, failed: 1, error: error.message };
    }
};

// --- Admin AI Auto-Fill (Başlık / Dil / Etiket / Açıklama) ---
const aiFillFormBtn = document.getElementById("aiFillFormBtn");
const adminAiModeBadge = document.getElementById("adminAiModeBadge");
const adminAiPreview = document.getElementById("adminAiPreview");
const adminAiPreviewBody = document.getElementById("adminAiPreviewBody");
const closeAdminAiPreviewBtn = document.getElementById("closeAdminAiPreviewBtn");

function updateAdminAiBadge(mode = null) {
    if (!adminAiModeBadge || !window.DevSnippetAI) return;
    const isRemote = mode ? mode === "remote" : window.DevSnippetAI.hasRemoteConfig();
    adminAiModeBadge.textContent = isRemote ? "Harici AI Modu" : "Yerel AI Modu";
    adminAiModeBadge.classList.toggle("is-remote", isRemote);
    adminAiModeBadge.classList.toggle("is-local", !isRemote);
}

async function handleAiFillForm() {
    if (!window.DevSnippetAI) {
        showToast("AI modülü yüklenemedi.", true);
        return;
    }

    const code = codeInput.value;
    if (!code.trim()) {
        if (adminAiPreview && adminAiPreviewBody) {
            adminAiPreviewBody.replaceChildren();
            const msg = document.createElement("p");
            msg.style.color = "#fde68a";
            msg.textContent = "Önce aşağıdaki 'Kod İçeriği' alanına bir kod parçacığı yapıştırın, ardından tekrar tıklayın.";
            adminAiPreviewBody.append(msg);
            adminAiPreview.hidden = false;
        }
        showToast("Önce Kod İçeriği alanına analiz edilecek bir kod yapıştırın.", true);
        codeInput.focus();
        return;
    }

    if (aiFillFormBtn) aiFillFormBtn.disabled = true;
    try {
        const suggestion = await window.DevSnippetAI.suggestMetadata(code, languageInput.value);
        const quickExplain = window.DevSnippetAI.explainCodeLocally({
            code,
            language: suggestion.language
        });

        updateAdminAiBadge(suggestion.mode);

        if (suggestion.language && Object.hasOwn(LANGUAGE_NAMES, suggestion.language)) {
            languageInput.value = suggestion.language;
            clearFieldError(languageInput, "language");
        }
        if (suggestion.title) {
            titleInput.value = suggestion.title;
            clearFieldError(titleInput, "title");
        }
        if (Array.isArray(suggestion.tags) && suggestion.tags.length > 0) {
            tagsInput.value = suggestion.tags.join(", ");
        }
        if (suggestion.description && !descriptionInput.value.trim()) {
            descriptionInput.value = suggestion.description;
            clearFieldError(descriptionInput, "description");
        }

        if (adminAiPreview && adminAiPreviewBody) {
            adminAiPreviewBody.replaceChildren();
            const infoLine = document.createElement("p");
            infoLine.textContent = `Tespit edilen dil: ${suggestion.languageLabel} (%${suggestion.confidence} güven) • Önerilen başlık ve ${suggestion.tags.length} etiket forma uygulandı.`;
            adminAiPreviewBody.append(infoLine);

            const topRisk = quickExplain.risks && quickExplain.risks[0];
            if (topRisk) {
                const riskLine = document.createElement("p");
                riskLine.style.marginTop = "6px";
                riskLine.style.color = topRisk.level === "high" ? "#fca5a5" : topRisk.level === "medium" ? "#fde68a" : "#94a3b8";
                riskLine.textContent = `İpucu: ${topRisk.title} — ${topRisk.detail}`;
                adminAiPreviewBody.append(riskLine);
            }

            if (suggestion.fallbackReason) {
                const fbLine = document.createElement("p");
                fbLine.style.marginTop = "6px";
                fbLine.style.color = "#fde68a";
                fbLine.textContent = `Not: ${suggestion.fallbackReason} (Yerel AI Modu kullanıldı)`;
                adminAiPreviewBody.append(fbLine);
            }

            adminAiPreview.hidden = false;
        }

        showToast(
            suggestion.mode === "remote"
                ? "Alanlar Harici AI önerisiyle dolduruldu."
                : "Alanlar Yerel AI Modu ile dolduruldu."
        );
    } finally {
        if (aiFillFormBtn) aiFillFormBtn.disabled = false;
    }
}

if (aiFillFormBtn) {
    aiFillFormBtn.addEventListener("click", handleAiFillForm);
}
if (closeAdminAiPreviewBtn && adminAiPreview) {
    closeAdminAiPreviewBtn.addEventListener("click", () => {
        adminAiPreview.hidden = true;
    });
}

// Initialize Admin Panel from MySQL via ./api.php
updateAdminAiBadge();
renderAdminPacksMenu();
loadSnippetsFromApi();
