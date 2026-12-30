(function (global) {
    "use strict";

    const AI_SETTINGS_KEY = "devsnippet:ai_settings";

    const LANGUAGE_LABELS = {
        csharp: "C# / .NET",
        python: "Python",
        sql: "SQL / MySQL",
        javascript: "JavaScript",
        htmlcss: "HTML & CSS"
    };

    const SEMANTIC_CONCEPTS = [
        {
            id: "sql-select",
            triggers: ["sql", "select", "sorgu", "sorgula", "listele", "veritabani", "mysql", "tablo", "join", "group"],
            codeTerms: ["select", "from", "where", "join", "group by", "order by", "count("],
            label: "SQL Sorgu"
        },
        {
            id: "sql-crud",
            triggers: ["crud", "insert", "update", "delete", "ekle", "guncelle", "sil", "veritabani", "mysql", "sql"],
            codeTerms: ["insert into", "update ", "delete from", "create table", "values"],
            label: "SQL CRUD"
        },
        {
            id: "loop",
            triggers: ["dongu", "loop", "for", "while", "foreach", "tekrar", "iterasyon", "gez", "dolas"],
            codeTerms: ["for ", "for(", "while ", "while(", "foreach", ".foreach(", ".map(", ".filter(", " for "],
            label: "Döngü / İterasyon"
        },
        {
            id: "api",
            triggers: ["api", "http", "istek", "fetch", "json", "sunucu", "rest", "endpoint", "ajax", "async", "asenkron"],
            codeTerms: ["fetch(", "httpclient", "getfromjsonasync", "async", "await", "json", "api.php", "response", "axios"],
            label: "API / HTTP İsteği"
        },
        {
            id: "sort-filter",
            triggers: ["sirala", "siralama", "sort", "filtre", "filtrele", "filtreleme", "arama", "ara", "linq", "where"],
            codeTerms: [".where(", ".orderby", ".sort(", ".filter(", "order by", "where ", "includes("],
            label: "Filtreleme / Sıralama"
        },
        {
            id: "layout-css",
            triggers: ["css", "html", "flexbox", "flex", "grid", "ortalama", "ortala", "hizala", "tasarim", "responsive", "kart", "stil", "sayfa"],
            codeTerms: ["display: flex", "display: grid", "justify-content", "align-items", "grid-template", "<!doctype", "<html", "@media"],
            label: "HTML / CSS Düzeni"
        },
        {
            id: "error-handling",
            triggers: ["hata", "error", "try", "catch", "except", "guvenli", "kontrol", "istisna", "exception"],
            codeTerms: ["try", "catch", "except", "throw ", "raise ", "finally"],
            label: "Hata Yönetimi"
        },
        {
            id: "function-class",
            triggers: ["fonksiyon", "function", "metot", "method", "sinif", "class", "record", "model", "debounce", "yardimci"],
            codeTerms: ["function ", "def ", "class ", "record ", "=>", "return "],
            label: "Fonksiyon / Model"
        }
    ];

    const TAG_PATTERNS = [
        { tag: "async", regex: /\b(async|await|Task<|Promise)\b/i },
        { tag: "api", regex: /\b(fetch|HttpClient|axios|api\.php|\/api\/|GetFromJsonAsync)\b/i },
        { tag: "json", regex: /\b(JSON|GetFromJsonAsync|json_encode|json\.loads)\b/i },
        { tag: "linq", regex: /\.(Where|Select|OrderBy|OrderByDescending|GroupBy|FirstOrDefault|ToList)\s*\(/ },
        { tag: "crud", regex: /\b(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)\b/i },
        { tag: "select", regex: /\bSELECT\b[\s\S]*\bFROM\b/i },
        { tag: "mysql", regex: /\b(VARCHAR|LONGTEXT|utf8mb4|CURDATE|AUTO_INCREMENT|MySQL)\b/i },
        { tag: "flexbox", regex: /display\s*:\s*flex|justify-content|align-items/i },
        { tag: "grid", regex: /display\s*:\s*grid|grid-template/i },
        { tag: "responsive", regex: /@media|auto-fit|minmax\(/i },
        { tag: "html5", regex: /<!DOCTYPE\s+html|<header|<main|<section|<footer/i },
        { tag: "döngü", regex: /\b(for|while|foreach)\b|\.(forEach|map)\s*\(/i },
        { tag: "filtreleme", regex: /\.(filter|Where)\s*\(|\bWHERE\b|\bif\s+.*in\b/i },
        { tag: "sıralama", regex: /\.(sort|OrderBy|OrderByDescending)\s*\(|\bORDER\s+BY\b/i },
        { tag: "hata-yakalama", regex: /\b(try|catch|except|throw|raise)\b/i },
        { tag: "dom", regex: /\b(document\.|querySelector|getElementById|addEventListener)\b/ },
        { tag: "performans", regex: /\b(debounce|throttle|setTimeout|memo|cache)\b/i },
        { tag: "record", regex: /\bpublic\s+record\b|\bswitch\b\s*\{/ },
        { tag: "comprehension", regex: /\[[^\]]+\bfor\b[^\]]+\bin\b[^\]]+\]/ }
    ];

    function foldTurkish(text) {
        return String(text || "")
            .toLocaleLowerCase("tr")
            .replace(/ç/g, "c")
            .replace(/ğ/g, "g")
            .replace(/ı/g, "i")
            .replace(/i̇/g, "i")
            .replace(/ö/g, "o")
            .replace(/ş/g, "s")
            .replace(/ü/g, "u");
    }

    function tokenize(text) {
        return foldTurkish(text)
            .split(/[^a-z0-9_+#.-]+/)
            .map(token => token.trim())
            .filter(token => token.length >= 2);
    }

    function getSettings() {
        try {
            const raw = localStorage.getItem(AI_SETTINGS_KEY);
            if (!raw) return { endpoint: "", apiKey: "", model: "" };
            const parsed = JSON.parse(raw);
            return {
                endpoint: typeof parsed.endpoint === "string" ? parsed.endpoint.trim() : "",
                apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey.trim() : "",
                model: typeof parsed.model === "string" ? parsed.model.trim() : ""
            };
        } catch {
            return { endpoint: "", apiKey: "", model: "" };
        }
    }

    function saveSettings(settings) {
        const clean = {
            endpoint: String((settings && settings.endpoint) || "").trim(),
            apiKey: String((settings && settings.apiKey) || "").trim(),
            model: String((settings && settings.model) || "").trim()
        };
        try {
            localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(clean));
            return { ok: true, settings: clean };
        } catch {
            return { ok: false, settings: clean };
        }
    }

    function clearSettings() {
        try {
            localStorage.removeItem(AI_SETTINGS_KEY);
        } catch {
            // Ignore storage restrictions
        }
        return { endpoint: "", apiKey: "", model: "" };
    }

    function hasRemoteConfig(settings = getSettings()) {
        return Boolean(settings.endpoint && settings.apiKey);
    }

    // --- Language Detection ---
    function detectLanguage(code, fallbackLanguage = "") {
        const text = String(code || "");
        const scores = {
            csharp: 0,
            python: 0,
            sql: 0,
            javascript: 0,
            htmlcss: 0
        };

        const rules = {
            csharp: [
                [/\busing\s+System\b/, 5],
                [/\bnamespace\s+\w+/, 4],
                [/\bpublic\s+(class|record|interface|static|async)\b/, 4],
                [/\bConsole\.Write(Line)?\b/, 5],
                [/\bHttpClient\b|\bGetFromJsonAsync\b/, 4],
                [/\b(List|Dictionary|IEnumerable|Task)<[^>]+>/, 4],
                [/\.(Where|Select|OrderBy|OrderByDescending|ToList)\s*\(/, 3],
                [/\bvar\s+\w+\s*=\s*new\b/, 3],
                [/\bstring\s+\w+\s*\(/, 2]
            ],
            python: [
                [/^\s*def\s+\w+\s*\(/m, 5],
                [/^\s*(from\s+\w+\s+import|import\s+\w+)/m, 4],
                [/\bprint\s*\(/, 3],
                [/\belif\b|\bNone\b|\bTrue\b|\bFalse\b/, 3],
                [/\[[^\]]+\bfor\b[^\]]+\bin\b[^\]]+\]/, 4],
                [/^\s*class\s+\w+\s*(\([^)]*\))?\s*:/m, 4],
                [/^\s*except\b.*:/m, 4]
            ],
            sql: [
                [/\bSELECT\b[\s\S]*\bFROM\b/i, 6],
                [/\bCREATE\s+TABLE\b/i, 6],
                [/\bINSERT\s+INTO\b/i, 6],
                [/\bUPDATE\s+\w+\s+SET\b/i, 6],
                [/\bDELETE\s+FROM\b/i, 6],
                [/\b(PRIMARY\s+KEY|VARCHAR|LONGTEXT|GROUP\s+BY|ORDER\s+BY|INNER\s+JOIN|LEFT\s+JOIN)\b/i, 4],
                [/\bWHERE\b/i, 2]
            ],
            javascript: [
                [/\b(const|let)\s+\w+\s*=/, 4],
                [/\basync\s+function\b|\bfunction\s+\w+\s*\(/, 4],
                [/=>\s*[\{(]/, 3],
                [/\b(document\.|window\.|console\.log|fetch\s*\(|localStorage\.)/, 4],
                [/\b(addEventListener|querySelector|getElementById)\b/, 4],
                [/\b(setTimeout|setInterval|Promise)\b/, 3],
                [/===/, 3]
            ],
            htmlcss: [
                [/<!DOCTYPE\s+html>/i, 6],
                [/<(html|head|body|header|main|section|footer|div|nav|form|button|span|input)\b/i, 4],
                [/\bdisplay\s*:\s*(flex|grid|block|inline-flex|none)\b/i, 5],
                [/\b(grid-template-columns|justify-content|align-items|border-radius|background-color|min-height)\s*:/i, 4],
                [/@media\s*\(/i, 4],
                [/^\s*[.#][\w-]+\s*\{/m, 4]
            ]
        };

        Object.entries(rules).forEach(([lang, langRules]) => {
            langRules.forEach(([regex, weight]) => {
                if (regex.test(text)) scores[lang] += weight;
            });
        });

        let bestLang = Object.hasOwn(LANGUAGE_LABELS, fallbackLanguage) ? fallbackLanguage : "javascript";
        let bestScore = 0;
        let totalScore = 0;

        Object.entries(scores).forEach(([lang, score]) => {
            totalScore += score;
            if (score > bestScore) {
                bestScore = score;
                bestLang = lang;
            }
        });

        const confidence = bestScore === 0
            ? 55
            : Math.min(98, Math.max(60, Math.round((bestScore / Math.max(totalScore, 1)) * 100)));

        return {
            language: bestLang,
            languageLabel: LANGUAGE_LABELS[bestLang] || bestLang,
            confidence
        };
    }

    // --- Line-by-Line Local Code Explainer ---
    function explainSingleLine(line, language) {
        const trimmed = line.trim();
        if (!trimmed) return null;

        if (/^(\/\/|#|<!--|\/\*|\*|--)/.test(trimmed)) {
            return "Açıklama / yorum satırı (kodun amacını belgeler).";
        }
        if (/^<!DOCTYPE/i.test(trimmed)) {
            return "Tarayıcıya belgenin modern HTML5 standardında olduğunu bildirir.";
        }
        if (/^(using\s+|import\s+|from\s+\S+\s+import|#include)/.test(trimmed)) {
            return "Gerekli harici kütüphane, ad alanı veya modülü dosyaya dahil eder.";
        }
        if (/^CREATE\s+TABLE/i.test(trimmed)) {
            const match = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?(\w+)/i.exec(trimmed);
            return match
                ? `Veritabanında '${match[1]}' adlı tabloyu oluşturur.`
                : "Yeni bir veritabanı tablosu şeması tanımlar.";
        }
        if (/^INSERT\s+INTO/i.test(trimmed)) {
            const match = /INSERT\s+INTO\s+[`"']?(\w+)/i.exec(trimmed);
            return match
                ? `'${match[1]}' tablosuna yeni kayıt ekleme işlemini başlatır.`
                : "Tabloya yeni satır ekler.";
        }
        if (/^VALUES\b/i.test(trimmed)) {
            return "INSERT sorgusu için eklenecek sütun değerlerini belirtir.";
        }
        if (/^SELECT\b/i.test(trimmed)) {
            return /\*/.test(trimmed)
                ? "Tablodaki tüm sütunları seçerek sorgular."
                : "Sorgu sonucunda getirilecek sütunları / hesaplamaları seçer.";
        }
        if (/^FROM\b/i.test(trimmed)) {
            return "Verinin okunacağı hedef tabloyu belirtir.";
        }
        if (/^(INNER|LEFT|RIGHT|FULL)?\s*JOIN\b/i.test(trimmed)) {
            return "İlişkili başka bir tabloyu ortak anahtar üzerinden birleştirir.";
        }
        if (/^WHERE\b/i.test(trimmed)) {
            return "Sorgu veya güncelleme/silme işlemini belirli koşula göre filtreler.";
        }
        if (/^GROUP\s+BY\b/i.test(trimmed)) {
            return "Kayıtları ortak değere göre gruplar (COUNT/SUM gibi özetler için).";
        }
        if (/^ORDER\s+BY\b/i.test(trimmed)) {
            return /DESC/i.test(trimmed)
                ? "Sonuçları azalan (büyükten küçüğe / en yeniden eskiye) sıralar."
                : "Sonuçları artan düzende sıralar.";
        }
        if (/^UPDATE\b/i.test(trimmed)) {
            return "Mevcut tablo kayıtlarını güncelleme işlemini başlatır.";
        }
        if (/^SET\b/i.test(trimmed)) {
            return "Güncellenecek sütunların yeni değerlerini atar.";
        }
        if (/^DELETE\s+FROM\b/i.test(trimmed)) {
            return "Belirtilen tablodan kayıt silme işlemini tanımlar.";
        }
        if (/\bpublic\s+record\b/.test(trimmed)) {
            const match = /record\s+(\w+)/.exec(trimmed);
            return match
                ? `'${match[1]}' adlı değişmez (immutable) veri modeli tanımlar.`
                : "Değişmez bir C# record veri tipi tanımlar.";
        }
        if (/^(export\s+)?(async\s+)?function\s+(\w+)|^def\s+(\w+)/.test(trimmed)) {
            const match = /(?:function|def)\s+(\w+)/.exec(trimmed);
            const isAsync = /\basync\b/.test(trimmed);
            const fnName = match ? match[1] : "";
            return isAsync
                ? `'${fnName}' adlı asenkron fonksiyonu tanımlar.`
                : `'${fnName}' adlı yeniden kullanılabilir fonksiyonu tanımlar.`;
        }
        if (/^(public|private|protected|internal)?\s*(static\s+)?(async\s+)?class\s+(\w+)/.test(trimmed)) {
            const match = /class\s+(\w+)/.exec(trimmed);
            return `'${match ? match[1] : ""}' sınıfını (class) tanımlar.`;
        }
        if (/\b(fetch|GetFromJsonAsync|HttpClient|axios)\b/.test(trimmed)) {
            return "Harici veya yerel API ucuna HTTP isteği gönderir / veri çeker.";
        }
        if (/\btry\b\s*[\{:]?$/.test(trimmed)) {
            return "Hata oluşabilecek kod bloğunu güvenli try kapsamına alır.";
        }
        if (/\b(catch|except)\b/.test(trimmed)) {
            return "Oluşan istisna/hata durumunu yakalayıp yönetir.";
        }
        if (/\b(throw|raise)\b/.test(trimmed)) {
            return "Hata koşulu oluştuğunda açıklayıcı bir istisna fırlatır.";
        }
        if (/^(if|elif|else\s+if)\b/.test(trimmed)) {
            return "Belirli bir koşulun sağlanıp sağlanmadığını kontrol eder.";
        }
        if (/^else\b/.test(trimmed)) {
            return "Önceki koşul sağlanmadığında çalışacak alternatif dalı başlatır.";
        }
        if (/\bswitch\b/.test(trimmed)) {
            return "Değere göre çoklu durum eşleştirmesi (pattern matching / switch) yapar.";
        }
        if (/^(for|foreach|while)\b/.test(trimmed)) {
            return "Koleksiyon veya koşul boyunca tekrarlayan döngü başlatır.";
        }
        if (/\.(Where|filter)\s*\(/.test(trimmed)) {
            return "Koleksiyondaki öğeleri verilen koşula göre filtreler.";
        }
        if (/\.(OrderBy|OrderByDescending|sort)\s*\(/.test(trimmed)) {
            return "Öğeleri belirtilen alana göre sıralar.";
        }
        if (/\.(Select|map)\s*\(/.test(trimmed)) {
            return "Her öğeyi yeni bir biçime / çıktı yapısına dönüştürür.";
        }
        if (/\b(setTimeout|clearTimeout)\b/.test(trimmed)) {
            return "Zamanlayıcıyı yöneterek gecikmeli veya kontrollü çalıştırma sağlar.";
        }
        if (/^(return)\b/.test(trimmed)) {
            return "Hesaplanan veya hazırlanan sonucu çağırana döndürür.";
        }
        if (/\b(console\.log|print\s*\(|Console\.Write)/.test(trimmed)) {
            return "Değeri veya sonucu konsol çıktısına yazdırır.";
        }
        if (language === "htmlcss" || /^([.#@:]?[\w-]+\s*\{|[\w-]+\s*:\s*[^;]+;?$|<\/?\w+)/.test(trimmed)) {
            if (/display\s*:\s*flex/i.test(trimmed)) return "Elemanı esnek kutu (Flexbox) düzenine geçirir.";
            if (/display\s*:\s*grid/i.test(trimmed)) return "Elemanı iki boyutlu CSS Grid ızgara düzenine geçirir.";
            if (/grid-template-columns/i.test(trimmed)) return "Grid sütun sayısını ve esnek genişlik kurallarını belirler.";
            if (/justify-content|align-items/i.test(trimmed)) return "İçerikleri yatay/dikey eksende hizalar.";
            if (/^<header|^<nav|^<main|^<section|^<footer/i.test(trimmed)) return "Semantik HTML5 sayfa bölümü tanımlar.";
            if (/^[.#][\w-]+\s*\{/.test(trimmed)) return `CSS seçicisi (${trimmed.replace("{", "").trim()}) için stil bloğunu açar.`;
            if (/^[\w-]+\s*:\s*.+/.test(trimmed)) return `CSS özelliği tanımlar (${trimmed.split(":")[0].trim()}).`;
            if (/^<\/\w+>/.test(trimmed)) return "Açılan HTML etiketini kapatır.";
        }
        if (/^(const|let|var)\s+(\w+)/.test(trimmed)) {
            const match = /^(?:const|let|var)\s+(\w+)/.exec(trimmed);
            return `'${match ? match[1] : ""}' değişkenini tanımlar ve ilk değerini atar.`;
        }
        if (/^[\}\]\);,]+$/.test(trimmed)) {
            return "Önceki kod bloğunu veya ifadeyi kapatır.";
        }
        if (/^\w+\s*=\s*.+/.test(trimmed)) {
            const varName = trimmed.split("=")[0].trim();
            return `'${varName}' değişkenine değer atar veya sonucu saklar.`;
        }

        return "İşlem adımını uygular ve veri akışını sürdürür.";
    }

    function detectCodeRisks(code, language) {
        const risks = [];
        const text = String(code || "");

        if (/\bDELETE\s+FROM\b/i.test(text) && !/\bWHERE\b/i.test(text)) {
            risks.push({
                level: "high",
                title: "WHERE koşulsuz DELETE riski",
                detail: "DELETE sorgusunda WHERE koşulu bulunamadı; bu haliyle tablodaki tüm kayıtları silebilir."
            });
        }
        if (/\bUPDATE\s+\w+\s+SET\b/i.test(text) && !/\bWHERE\b/i.test(text)) {
            risks.push({
                level: "high",
                title: "WHERE koşulsuz UPDATE riski",
                detail: "UPDATE sorgusunda WHERE filtresi yok; tüm satırlar istenmeden güncellenebilir."
            });
        }
        if (/\bSELECT\s+\*/i.test(text)) {
            risks.push({
                level: "medium",
                title: "SELECT * performans ipucu",
                detail: "Tüm sütunları çekmek yerine yalnızca gerekli sütun adlarını yazmak ağ ve bellek kullanımını azaltır."
            });
        }
        if (/(\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b)[\s\S]{0,80}(\$\{|\+\s*\w+|\$_\w+)/i.test(text)) {
            risks.push({
                level: "high",
                title: "SQL Injection riski",
                detail: "SQL metnine doğrudan değişken birleştiriliyor görünüyor; parametreli sorgu (Prepared Statement) kullanın."
            });
        }
        if (/\beval\s*\(|\bexec\s*\(/i.test(text)) {
            risks.push({
                level: "high",
                title: "Güvensiz dinamik kod çalıştırma (eval/exec)",
                detail: "eval/exec çağrıları güvenlik açığına yol açabilir; güvenli veri ayrıştırıcılar tercih edin."
            });
        }
        if (/\.innerHTML\s*=/.test(text)) {
            risks.push({
                level: "medium",
                title: "XSS riski (innerHTML)",
                detail: "Kullanıcı verisi innerHTML ile basılırsa XSS riski oluşur; mümkünse textContent veya DOM API kullanın."
            });
        }
        if (/\bfetch\s*\(/.test(text) && !/\.ok\b/.test(text)) {
            risks.push({
                level: "medium",
                title: "HTTP durum kontrolü eksik (response.ok)",
                detail: "fetch() 404/500 hatalarında reject etmez; response.ok kontrolü ve try/catch eklemeniz önerilir."
            });
        }
        if (/\bfetch\s*\(|\bGetFromJsonAsync\b/.test(text) && !/\b(try|catch)\b/.test(text)) {
            risks.push({
                level: "info",
                title: "Ağ hatası için try/catch önerisi",
                detail: "Harici ağ çağrılarını try/catch bloğu içine alarak bağlantı kopmalarında kullanıcıya anlaşılır mesaj gösterin."
            });
        }
        if (/\bnew\s+HttpClient\s*\(/.test(text)) {
            risks.push({
                level: "info",
                title: "HttpClient yaşam döngüsü ipucu",
                detail: "Üretim .NET projelerinde soket tükenmesini önlemek için IHttpClientFactory veya paylaşımlı HttpClient önerilir."
            });
        }
        if (/\.(Result|Wait\(\))/.test(text) && language === "csharp") {
            risks.push({
                level: "high",
                title: "Asenkron kilitlenme (deadlock) riski",
                detail: ".Result veya .Wait() yerine await kullanmak UI/sunucu iş parçacığı kilitlenmesini önler."
            });
        }
        if (/^\s*except\s*:/m.test(text)) {
            risks.push({
                level: "medium",
                title: "Genel 'except:' bloğu",
                detail: "Tüm hataları sessizce yakalamak yerine 'except Exception as e:' gibi belirli istisna türlerini yakalayın."
            });
        }
        if (/(password|api_?key|secret|token)\s*[:=]\s*["'][^"']{4,}["']/i.test(text)) {
            risks.push({
                level: "high",
                title: "Sabit kodlanmış gizli anahtar/parola",
                detail: "Kod içinde doğrudan parola veya API anahtarı görünüyor; bunları ortam değişkenlerinde (.env) saklayın."
            });
        }
        if (/\bvar\s+\w+\s*=/.test(text) && language === "javascript") {
            risks.push({
                level: "info",
                title: "Modern değişken tanımı",
                detail: "JavaScript'te 'var' yerine blok kapsamlı 'const' veya 'let' kullanmak daha güvenlidir."
            });
        }
        if (/!important/.test(text)) {
            risks.push({
                level: "info",
                title: "CSS !important kullanımı",
                detail: "!important seçici önceliğini zorlaştırabilir; mümkünse daha özgün sınıf seçicileri kullanın."
            });
        }

        if (risks.length === 0) {
            risks.push({
                level: "info",
                title: "Kritik risk tespit edilmedi",
                detail: "Kod temiz görünüyor. Üretim ortamında kenar durumlar (boş girdi, zaman aşımı) için doğrulama eklemek faydalıdır."
            });
        }

        return risks;
    }

    function explainCodeLocally(snippet) {
        const code = String((snippet && snippet.code) || "");
        const lines = code.split(/\r?\n/);
        const nonEmptyLines = lines.filter(l => l.trim().length > 0);
        const detected = detectLanguage(code, snippet && snippet.language);
        const lang = (snippet && snippet.language && LANGUAGE_LABELS[snippet.language])
            ? snippet.language
            : detected.language;
        const langLabel = LANGUAGE_LABELS[lang] || detected.languageLabel;

        const constructs = [];
        if (/\b(async|await)\b/.test(code)) constructs.push("asenkron akış (async/await)");
        if (/\b(fetch|HttpClient|GetFromJsonAsync|axios)\b/i.test(code)) constructs.push("HTTP/API veri iletişimi");
        if (/\b(SELECT|INSERT|UPDATE|DELETE|CREATE\s+TABLE)\b/i.test(code)) constructs.push("veritabanı SQL sorguları");
        if (/\.(Where|Select|OrderBy|filter|map|sort)\s*\(/.test(code)) constructs.push("koleksiyon filtreleme/dönüşüm");
        if (/\b(for|while|foreach)\b/i.test(code)) constructs.push("döngü yapısı");
        if (/\b(function|def|class|record)\b/.test(code)) constructs.push("fonksiyon/model tanımı");
        if (/\b(try|catch|except)\b/.test(code)) constructs.push("hata yakalama bloğu");
        if (/display\s*:\s*(flex|grid)/i.test(code)) constructs.push("modern CSS yerleşim (Flexbox/Grid)");
        if (/<!DOCTYPE|<header|<main|<section/i.test(code)) constructs.push("semantik HTML5 yapısı");

        const branchCount = (code.match(/\b(if|else|switch|case|for|while|catch|except)\b/g) || []).length;
        const complexity = branchCount >= 6 || nonEmptyLines.length >= 35
            ? "Orta-Yüksek"
            : branchCount >= 2 || nonEmptyLines.length >= 12
                ? "Orta"
                : "Düşük";

        const featurePhrase = constructs.length > 0
            ? `İçerisinde ${constructs.slice(0, 3).join(", ")} kullanılıyor.`
            : "Temel işlem ve yapılandırma ifadelerinden oluşuyor.";

        const summary = `Bu ${langLabel} kod parçacığı toplam ${nonEmptyLines.length} etkin satırdan oluşuyor (Karmaşıklık: ${complexity}). ${featurePhrase}`;

        const lineExplanations = [];
        lines.forEach((rawLine, index) => {
            if (!rawLine.trim()) return;
            if (lineExplanations.length >= 35) return;
            const explanation = explainSingleLine(rawLine, lang);
            if (explanation) {
                lineExplanations.push({
                    line: index + 1,
                    code: rawLine.trim().slice(0, 110),
                    explanation
                });
            }
        });

        const risks = detectCodeRisks(code, lang);
        const suggested = suggestMetadataLocally(code, lang);

        return {
            mode: "local",
            language: lang,
            languageLabel: langLabel,
            summary,
            complexity,
            lineCount: nonEmptyLines.length,
            lineExplanations,
            risks,
            suggestedTags: suggested.tags
        };
    }

    // --- Smart Title / Language / Tag Suggester ---
    function extractMainSymbol(code) {
        const patterns = [
            /(?:async\s+)?function\s+([a-zA-Z_]\w*)/,
            /\bdef\s+([a-zA-Z_]\w*)/,
            /\b(?:class|record|interface)\s+([a-zA-Z_]\w*)/,
            /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?(\w+)/i,
            /\b(?:FROM|INTO|UPDATE)\s+[`"']?(\w+)/i,
            /^\s*\.([a-zA-Z][\w-]{2,})\s*\{/m
        ];
        for (const regex of patterns) {
            const match = regex.exec(code);
            if (match && match[1]) return match[1];
        }
        return "";
    }

    function suggestMetadataLocally(code, hintLanguage = "") {
        const text = String(code || "").trim();
        const detected = detectLanguage(text, hintLanguage);
        const lang = detected.language;
        const symbol = extractMainSymbol(text);

        // Build tags
        const tags = [];
        const baseTagMap = {
            csharp: "csharp",
            python: "python",
            sql: "sql",
            javascript: "javascript",
            htmlcss: /display\s*:|@media|\{[^}]*:/.test(text) ? "css" : "html5"
        };
        if (baseTagMap[lang]) tags.push(baseTagMap[lang]);

        TAG_PATTERNS.forEach(item => {
            if (item.regex.test(text) && !tags.includes(item.tag)) {
                tags.push(item.tag);
            }
        });

        if (tags.length < 3) {
            if (lang === "htmlcss" && !tags.includes("layout")) tags.push("layout");
            else if (!tags.includes("kod-ornegi")) tags.push("kod-ornegi");
        }
        const finalTags = tags.slice(0, 6);

        // Build smart Turkish title
        let title = "";
        if (lang === "sql") {
            const verbs = [];
            if (/\bCREATE\s+TABLE\b/i.test(text)) verbs.push("CREATE TABLE");
            if (/\bINSERT\s+INTO\b/i.test(text)) verbs.push("INSERT");
            if (/\bSELECT\b/i.test(text)) verbs.push("SELECT");
            if (/\bUPDATE\b/i.test(text)) verbs.push("UPDATE");
            if (/\bDELETE\b/i.test(text)) verbs.push("DELETE");
            const tablePart = symbol ? `'${symbol}' Tablosu ` : "";
            title = verbs.length > 0
                ? `SQL ${tablePart}${verbs.slice(0, 2).join(" ve ")} Sorgusu`
                : "SQL Veritabanı Sorgu Örneği";
        } else if (lang === "htmlcss") {
            if (/display\s*:\s*flex/i.test(text)) title = "CSS Flexbox Hizalama ve Kart Düzeni";
            else if (/display\s*:\s*grid/i.test(text)) title = "Responsive CSS Grid Izgara Düzeni";
            else if (/<!DOCTYPE\s+html/i.test(text)) title = "Semantik HTML5 Sayfa Şablonu";
            else if (symbol) title = `CSS .${symbol} Bileşen Stili`;
            else title = "HTML & CSS Arayüz Bileşeni";
        } else if (lang === "csharp") {
            if (/\bHttpClient\b|\bGetFromJsonAsync\b/.test(text)) title = "C# Async HttpClient API İsteği";
            else if (/\.(Where|OrderBy|Select)\s*\(/.test(text)) title = "C# LINQ Filtreleme ve Sıralama";
            else if (/\bpublic\s+record\b/.test(text)) title = symbol ? `C# ${symbol} Record Veri Modeli` : "C# Record ve Pattern Matching";
            else if (symbol) title = `C# ${symbol} Yardımcı Sınıf / Metot`;
            else title = "C# / .NET Kod Parçacığı";
        } else if (lang === "python") {
            if (/\[[^\]]+\bfor\b[^\]]+\bin\b[^\]]+\]/.test(text)) title = "Python Liste Üreteci (Comprehension) Filtreleme";
            else if (symbol) title = `Python ${symbol} Fonksiyonu`;
            else if (/\bimport\s+requests\b/.test(text)) title = "Python HTTP API İsteği";
            else title = "Python Yardımcı Kod Parçacığı";
        } else {
            if (/\bfetch\s*\(/.test(text)) title = symbol ? `JavaScript ${symbol} Fetch API İsteği` : "JavaScript Fetch API JSON İsteği";
            else if (/\bdebounce\b/i.test(text)) title = "JavaScript Debounce Yardımcı Fonksiyonu";
            else if (symbol) title = `JavaScript ${symbol} Fonksiyonu`;
            else title = "JavaScript Yardımcı Kod Parçacığı";
        }

        const description = `${LANGUAGE_LABELS[lang]} için ${finalTags.slice(0, 3).join(", ")} odaklı yeniden kullanılabilir kod parçacığı.`;

        return {
            mode: "local",
            language: lang,
            languageLabel: detected.languageLabel,
            confidence: detected.confidence,
            title: title.slice(0, 120),
            tags: finalTags,
            description: description.slice(0, 220)
        };
    }

    // --- Smart Natural Language Search (TF-IDF + Semantic Concept Expansion) ---
    function smartSearchLocally(query, snippets) {
        const rawQuery = String(query || "").trim();
        const list = Array.isArray(snippets) ? snippets : [];
        if (!rawQuery || list.length === 0) {
            return {
                mode: "local",
                query: rawQuery,
                matchedConcepts: [],
                results: []
            };
        }

        const queryTokens = tokenize(rawQuery);
        const foldedQuery = foldTurkish(rawQuery);

        // Find semantic concepts triggered by query
        const matchedConcepts = SEMANTIC_CONCEPTS.filter(concept =>
            concept.triggers.some(trigger =>
                foldedQuery.includes(trigger) || queryTokens.some(tok => tok.startsWith(trigger) || trigger.startsWith(tok))
            )
        );

        // Compute Document Frequency (DF) for TF-IDF weighting
        const docCount = list.length;
        const docFreq = new Map();
        const docTokenCache = list.map(snippet => {
            const combined = [
                snippet.title || "",
                snippet.description || "",
                snippet.language || "",
                LANGUAGE_LABELS[snippet.language] || "",
                Array.isArray(snippet.tags) ? snippet.tags.join(" ") : "",
                snippet.code || ""
            ].join(" ");
            const tokens = tokenize(combined);
            const unique = new Set(tokens);
            unique.forEach(tok => docFreq.set(tok, (docFreq.get(tok) || 0) + 1));
            return { tokens, unique, foldedCombined: foldTurkish(combined) };
        });

        const scored = [];

        list.forEach((snippet, idx) => {
            let score = 0;
            const reasons = [];
            const titleFolded = foldTurkish(snippet.title || "");
            const descFolded = foldTurkish(snippet.description || "");
            const langFolded = foldTurkish(`${snippet.language || ""} ${LANGUAGE_LABELS[snippet.language] || ""}`);
            const tagsList = Array.isArray(snippet.tags) ? snippet.tags : [];
            const tagsFolded = tagsList.map(t => foldTurkish(t));
            const codeFolded = foldTurkish(snippet.code || "");
            const docTokens = docTokenCache[idx].tokens;

            // Exact phrase boost
            if (foldedQuery.length >= 3 && titleFolded.includes(foldedQuery)) {
                score += 24;
                reasons.push("Başlıkta tam eşleşme");
            } else if (foldedQuery.length >= 3 && codeFolded.includes(foldedQuery)) {
                score += 14;
                reasons.push("Kod içinde doğrudan eşleşme");
            }

            // Token TF-IDF & field weights
            queryTokens.forEach(tok => {
                const df = docFreq.get(tok) || 1;
                const idf = Math.log((docCount + 1) / (df + 0.5)) + 1;

                if (titleFolded.includes(tok)) {
                    score += 10 * idf;
                    if (!reasons.includes("Başlık eşleşmesi")) reasons.push("Başlık eşleşmesi");
                }
                if (langFolded.includes(tok)) {
                    score += 9 * idf;
                    if (!reasons.includes(`Dil: ${LANGUAGE_LABELS[snippet.language] || snippet.language}`)) {
                        reasons.push(`Dil: ${LANGUAGE_LABELS[snippet.language] || snippet.language}`);
                    }
                }
                const matchedTagIdx = tagsFolded.findIndex(t => t.includes(tok) || tok.includes(t));
                if (matchedTagIdx !== -1) {
                    score += 9 * idf;
                    const tagReason = `Etiket: #${tagsList[matchedTagIdx]}`;
                    if (!reasons.includes(tagReason)) reasons.push(tagReason);
                }
                if (descFolded.includes(tok)) {
                    score += 6 * idf;
                    if (!reasons.includes("Açıklama eşleşmesi")) reasons.push("Açıklama eşleşmesi");
                }

                // Code TF-IDF
                let tf = 0;
                for (let i = 0; i < docTokens.length; i++) {
                    if (docTokens[i] === tok || docTokens[i].startsWith(tok)) tf += 1;
                }
                if (tf > 0) {
                    score += Math.min(4, 1 + Math.log(tf)) * 4 * idf;
                    if (!reasons.includes("Kod içeriği eşleşmesi")) reasons.push("Kod içeriği eşleşmesi");
                }
            });

            // Semantic concept boost
            matchedConcepts.forEach(concept => {
                const hitTerm = concept.codeTerms.find(term => codeFolded.includes(term) || titleFolded.includes(term));
                if (hitTerm) {
                    score += 12;
                    const reason = `Kavram: ${concept.label}`;
                    if (!reasons.includes(reason)) reasons.push(reason);
                }
            });

            if (score > 0) {
                scored.push({
                    snippet,
                    rawScore: score,
                    reasons: reasons.slice(0, 3)
                });
            }
        });

        scored.sort((a, b) => b.rawScore - a.rawScore);
        const maxScore = scored.length > 0 ? scored[0].rawScore : 1;

        const results = scored.slice(0, 8).map(item => ({
            snippet: item.snippet,
            score: Math.min(99, Math.max(35, Math.round((item.rawScore / Math.max(maxScore, 12)) * 96))),
            reasons: item.reasons
        }));

        return {
            mode: "local",
            query: rawQuery,
            matchedConcepts: matchedConcepts.map(c => c.label),
            results
        };
    }

    // --- Optional External AI Endpoint Caller (with guaranteed safe fallback) ---
    async function callRemoteJson(systemPrompt, userPrompt) {
        const settings = getSettings();
        if (!hasRemoteConfig(settings)) {
            return { ok: false, reason: "Harici API anahtarı tanımlı değil." };
        }

        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 14000);

        try {
            const isGeminiUrl = settings.endpoint.includes("generativelanguage.googleapis.com");
            let response;

            if (isGeminiUrl) {
                const url = settings.endpoint.includes("key=")
                    ? settings.endpoint
                    : `${settings.endpoint}${settings.endpoint.includes("?") ? "&" : "?"}key=${encodeURIComponent(settings.apiKey)}`;
                response = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    signal: controller.signal,
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
                        generationConfig: { responseMimeType: "application/json" }
                    })
                });
            } else {
                response = await fetch(settings.endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${settings.apiKey}`
                    },
                    signal: controller.signal,
                    body: JSON.stringify({
                        model: settings.model || "gpt-4o-mini",
                        temperature: 0.2,
                        messages: [
                            { role: "system", content: systemPrompt },
                            { role: "user", content: userPrompt }
                        ]
                    })
                });
            }

            if (!response.ok) {
                return { ok: false, reason: `Harici API HTTP ${response.status} döndürdü.` };
            }

            const payload = await response.json();
            let content = "";
            if (isGeminiUrl) {
                content = payload && payload.candidates && payload.candidates[0] && payload.candidates[0].content && payload.candidates[0].content.parts && payload.candidates[0].content.parts[0]
                    ? payload.candidates[0].content.parts[0].text
                    : "";
            } else {
                content = payload && payload.choices && payload.choices[0] && payload.choices[0].message
                    ? payload.choices[0].message.content
                    : "";
            }

            const jsonMatch = String(content || "").match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                return { ok: false, reason: "Harici API beklenen JSON biçimini döndürmedi." };
            }

            return { ok: true, data: JSON.parse(jsonMatch[0]) };
        } catch (error) {
            const msg = error && error.name === "AbortError"
                ? "Harici API zaman aşımına uğradı."
                : "Harici API bağlantısı kurulamadı (ağ veya CORS).";
            return { ok: false, reason: msg };
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    async function explainCode(snippet) {
        const localResult = explainCodeLocally(snippet);
        if (!hasRemoteConfig()) {
            return localResult;
        }

        const systemPrompt = "Sen deneyimli bir Türk yazılım mimarısın. Sadece geçerli JSON döndür: {\"summary\":\"...\",\"lineExplanations\":[{\"line\":1,\"code\":\"...\",\"explanation\":\"...\"}],\"risks\":[{\"level\":\"high|medium|info\",\"title\":\"...\",\"detail\":\"...\"}],\"suggestedTags\":[\"...\"]}";
        const userPrompt = `Başlık: ${snippet.title || "-"}\nDil: ${snippet.language || localResult.language}\nKod:\n${snippet.code || ""}`;

        const remote = await callRemoteJson(systemPrompt, userPrompt);
        if (!remote.ok || !remote.data || typeof remote.data.summary !== "string") {
            return {
                ...localResult,
                mode: "local",
                fallbackReason: remote.reason || "Yerel AI motoruna geçildi."
            };
        }

        return {
            mode: "remote",
            language: localResult.language,
            languageLabel: localResult.languageLabel,
            summary: remote.data.summary,
            complexity: localResult.complexity,
            lineCount: localResult.lineCount,
            lineExplanations: Array.isArray(remote.data.lineExplanations) && remote.data.lineExplanations.length > 0
                ? remote.data.lineExplanations
                : localResult.lineExplanations,
            risks: Array.isArray(remote.data.risks) && remote.data.risks.length > 0
                ? remote.data.risks
                : localResult.risks,
            suggestedTags: Array.isArray(remote.data.suggestedTags) && remote.data.suggestedTags.length > 0
                ? remote.data.suggestedTags
                : localResult.suggestedTags
        };
    }

    async function suggestMetadata(code, hintLanguage = "") {
        const localResult = suggestMetadataLocally(code, hintLanguage);
        if (!hasRemoteConfig()) {
            return localResult;
        }

        const systemPrompt = "Verilen kod parçacığı için yalnızca geçerli JSON döndür: {\"language\":\"csharp|python|sql|javascript|htmlcss\",\"title\":\"Türkçe kısa başlık\",\"tags\":[\"etiket1\",\"etiket2\"],\"description\":\"Türkçe tek cümle açıklama\"}";
        const userPrompt = `Kod:\n${code || ""}`;

        const remote = await callRemoteJson(systemPrompt, userPrompt);
        if (!remote.ok || !remote.data || typeof remote.data.title !== "string") {
            return {
                ...localResult,
                mode: "local",
                fallbackReason: remote.reason || "Yerel AI motoruna geçildi."
            };
        }

        const validLang = Object.hasOwn(LANGUAGE_LABELS, remote.data.language)
            ? remote.data.language
            : localResult.language;

        return {
            mode: "remote",
            language: validLang,
            languageLabel: LANGUAGE_LABELS[validLang],
            confidence: 95,
            title: remote.data.title.trim().slice(0, 120) || localResult.title,
            tags: Array.isArray(remote.data.tags) && remote.data.tags.length > 0
                ? remote.data.tags.map(t => String(t).trim()).filter(Boolean).slice(0, 6)
                : localResult.tags,
            description: typeof remote.data.description === "string" && remote.data.description.trim()
                ? remote.data.description.trim().slice(0, 300)
                : localResult.description
        };
    }

    async function smartSearch(query, snippets) {
        const localResult = smartSearchLocally(query, snippets);
        if (!hasRemoteConfig() || localResult.results.length === 0) {
            return localResult;
        }

        // Keep verified snippet ranking from TF-IDF engine and optionally ask remote AI for a 1-sentence recommendation
        const topSummary = localResult.results.slice(0, 5).map(r => `${r.snippet.id}: ${r.snippet.title} (${r.snippet.language})`).join("\n");
        const remote = await callRemoteJson(
            "Kullanıcı sorgusu için listedeki en uygun snippet'i öneren 1 cümle Türkçe özet JSON döndür: {\"note\":\"...\"}",
            `Sorgu: ${query}\nAdaylar:\n${topSummary}`
        );

        if (!remote.ok || !remote.data || typeof remote.data.note !== "string") {
            return {
                ...localResult,
                mode: "local",
                fallbackReason: remote.reason
            };
        }

        return {
            ...localResult,
            mode: "remote",
            aiNote: remote.data.note.trim()
        };
    }

    global.DevSnippetAI = {
        getSettings,
        saveSettings,
        clearSettings,
        hasRemoteConfig,
        detectLanguage,
        explainCode,
        explainCodeLocally,
        suggestMetadata,
        suggestMetadataLocally,
        smartSearch,
        smartSearchLocally
    };
})(window);
