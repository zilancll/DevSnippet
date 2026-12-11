const languageNames = {
    csharp: "C# / .NET",
    python: "Python",
    sql: "SQL / MySQL",
    javascript: "JavaScript",
    htmlcss: "HTML & CSS"
};

const favoriteStorageKey = "devsnippet:favorites";
const snippetsStorageKey = "devsnippet:snippets";
const snippetsContainer = document.getElementById("snippetsContainer");
const searchInput = document.getElementById("searchInput");
const workspaceSelect = document.getElementById("workspaceSelect");
const roleSelect = document.getElementById("roleSelect");
const addSnippetButton = document.getElementById("addSnippetButton");
const storageStatus = document.getElementById("storageStatus");
const notice = document.getElementById("appNotice");

let snippets = [];
let usingLocalStorage = window.location.protocol === "file:";
let selectedLanguage = "all";
let noticeTimeout;

function showToast(message, isError = false) {
    notice.textContent = message;
    notice.classList.toggle("notice-error", isError);
    notice.classList.add("visible");
    notice.setAttribute("aria-live", isError ? "assertive" : "polite");
    window.clearTimeout(noticeTimeout);
    noticeTimeout = window.setTimeout(() => notice.classList.remove("visible"), 2600);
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

async function copyCode(code) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(code);
        } else {
            const temporaryInput = document.createElement("textarea");
            temporaryInput.value = code;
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
        showToast("Kod panoya kopyalandı.");
    } catch (error) {
        console.error("Kod panoya kopyalanamadı:", error);
        showToast("Kod kopyalanamadı. Tarayıcı pano izinlerini kontrol edin.", true);
    }
}

function createSnippetCard(snippet) {
    const card = document.createElement("article");
    card.className = "snippet-card";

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

    const copyButton = createButton(
        "btn-copy",
        "fa-regular fa-copy",
        "Kopyala",
        () => copyCode(snippet.code)
    );
    actions.append(favoriteButton, copyButton);
    header.append(titleGroup, actions);

    const body = document.createElement("div");
    body.className = "snippet-body";
    const description = document.createElement("p");
    description.className = "snippet-desc";
    description.textContent = snippet.description;
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.textContent = snippet.code;
    pre.append(code);
    body.append(description, pre);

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

function readLocalSnippets(workspace = workspaceSelect.value) {
    const storedSnippets = localStorage.getItem(getSnippetsStorageKey(workspace));
    if (!storedSnippets) return [];

    const parsedSnippets = JSON.parse(storedSnippets);
    if (!Array.isArray(parsedSnippets)) {
        throw new Error("Snippet verisi beklenen biçimde değil.");
    }
    return parsedSnippets;
}

function writeLocalSnippets(snippetList, workspace = workspaceSelect.value) {
    localStorage.setItem(getSnippetsStorageKey(workspace), JSON.stringify(snippetList));
}

function persistLocalSnippet(snippet) {
    const localSnippets = readLocalSnippets();
    const existingIndex = localSnippets.findIndex(item => item.id === snippet.id);
    if (existingIndex === -1) {
        localSnippets.push(snippet);
    } else {
        localSnippets[existingIndex] = snippet;
    }
    writeLocalSnippets(localSnippets);
}

function loadLocalSnippets() {
    usingLocalStorage = true;
    try {
        snippets = readLocalSnippets();
        storageStatus.textContent = "Yerel depolama kullanılıyor (backend çevrimdışı).";
    } catch (error) {
        console.error("Yerel snippet'lar okunamadı:", error);
        snippets = [];
        storageStatus.textContent = "Yerel depolama okunamadı.";
        showToast("Snippet'lar yüklenemedi. Tarayıcı depolama ayarlarını kontrol edin.", true);
    }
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
                snippet.code
            ].join(" ").toLocaleLowerCase("tr");
            return searchableText.includes(searchTerm);
        })
        .sort((first, second) => {
            const dateOrder = first.date.localeCompare(second.date);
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

async function loadSnippets() {
    if (window.location.protocol === "file:") {
        loadLocalSnippets();
        return;
    }

    storageStatus.textContent = "Snippet'lar yükleniyor...";
    try {
        const response = await fetch(`/api/snippets?workspace=${encodeURIComponent(workspaceSelect.value)}`);
        if (!response.ok) throw new Error(`Sunucu ${response.status} yanıtı verdi.`);
        const loadedSnippets = await response.json();
        if (!Array.isArray(loadedSnippets)) throw new Error("Sunucu geçersiz snippet verisi döndürdü.");
        let cachedSnippets = [];
        try {
            cachedSnippets = readLocalSnippets();
        } catch (error) {
            console.error("Yerel snippet önbelleği okunamadı:", error);
        }
        const snippetsById = new Map(cachedSnippets.map(snippet => [snippet.id, snippet]));
        loadedSnippets.forEach(snippet => snippetsById.set(snippet.id, snippet));
        snippets = [...snippetsById.values()];
        usingLocalStorage = false;
        storageStatus.textContent = "Backend kullanılıyor; yerel yedek güncel tutuluyor.";
        try {
            writeLocalSnippets(snippets);
        } catch (error) {
            console.error("Snippet yedeği yerel depolamaya yazılamadı:", error);
            showToast("Backend çalışıyor ancak yerel yedek kaydedilemedi.", true);
        }
        filterSnippets();
    } catch (error) {
        console.warn("Backend'e ulaşılamadı; yerel depolama kullanılacak:", error);
        loadLocalSnippets();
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

    const today = new Date().toISOString().slice(0, 10);
    const snippet = {
        id: window.crypto && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: document.getElementById("formTitle").value.trim(),
        language: document.getElementById("formLanguage").value,
        description: document.getElementById("formDescription").value.trim(),
        code: document.getElementById("formCode").value,
        date: today,
        workspace: workspaceSelect.value,
        versions: [{ version: "1.0", date: today, code: document.getElementById("formCode").value }]
    };

    if (usingLocalStorage || window.location.protocol === "file:") {
        try {
            persistLocalSnippet(snippet);
            snippets = readLocalSnippets();
            storageStatus.textContent = "Yerel depolama kullanılıyor.";
            document.getElementById("addSnippetForm").reset();
            closeModal("addModal");
            filterSnippets();
            showToast("Kod parçacığı yerel depolamaya kaydedildi.");
        } catch (error) {
            console.error("Snippet yerel depolamaya kaydedilemedi:", error);
            showToast("Snippet kaydedilemedi. Tarayıcı depolama alanını kontrol edin.", true);
        }
        return;
    }

    try {
        const response = await fetch("/api/snippets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(snippet)
        });
        if (!response.ok) throw new Error(`Sunucu ${response.status} yanıtı verdi.`);
        snippets = [...snippets, snippet];
        try {
            writeLocalSnippets(snippets);
        } catch (storageError) {
            console.error("Snippet yedeği yerel depolamaya yazılamadı:", storageError);
        }
        document.getElementById("addSnippetForm").reset();
        closeModal("addModal");
        await loadSnippets();
        showToast("Kod parçacığı kaydedildi.");
    } catch (error) {
        console.warn("Backend'e snippet kaydedilemedi; yerel depolamaya geçiliyor:", error);
        try {
            persistLocalSnippet(snippet);
            snippets = readLocalSnippets();
            usingLocalStorage = true;
            storageStatus.textContent = "Yerel depolama kullanılıyor (backend çevrimdışı).";
            document.getElementById("addSnippetForm").reset();
            closeModal("addModal");
            filterSnippets();
            showToast("Backend'e ulaşılamadı; snippet yerel depolamaya kaydedildi.");
        } catch (storageError) {
            console.error("Snippet yerel depolamaya kaydedilemedi:", storageError);
            showToast("Snippet kaydedilemedi. Tarayıcı depolama alanını kontrol edin.", true);
        }
    }
}

window.filterByLanguage = filterByLanguage;
window.filterSnippets = filterSnippets;
window.openAddModal = openAddModal;
window.closeModal = closeModal;
window.handleFormSubmit = handleFormSubmit;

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

loadSnippets();
