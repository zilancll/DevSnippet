# DevSnippet

Kod Parçacığı Kütüphanesi web projesi.

## Yerel sunucuda çalıştırma

Proje klasöründe PowerShell açın ve bağımlılıkları kurup FastAPI sunucusunu başlatın:

```powershell
python -m pip install fastapi uvicorn
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Tarayıcıda [http://127.0.0.1:8000](http://127.0.0.1:8000) adresini açın. Arayüz ve `/api/snippets` aynı origin üzerinden sunulduğu için CORS hatası oluşmaz.

Sunucu başlatılmadan `index.html` dosyası doğrudan açılırsa veya API erişilemezse uygulama snippet'ları tarayıcının `localStorage` alanında, çalışma alanına göre saklar. Arama, dil filtresi ve sıralama her iki modda da kullanılabilir. `file://` verileri, sunucu adresindeki verilerden bağımsızdır.
