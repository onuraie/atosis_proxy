# ATOSİS v2 — Vercel Canlı Takip Köprüsü

## 2 Dakikada Kurulum (GitHub + Vercel)

1. GitHub'da yeni bir depo oluştur (örneğin `atosis-proxy`) ve bu klasördeki 3 dosyayı (`package.json`, `vercel.json`, `api/index.js`) yükle.
2. [vercel.com](https://vercel.com) adresine GitHub hesabınla giriş yap.
3. **Add New → Project** seçip `atosis-proxy` deposunu **Import** et ve **Deploy** butonuna bas (hiçbir ayar değiştirmen gerekmez).
4. Yayınlanınca verilen adresi test et:
   - `https://<proje-adin>.vercel.app/health?test=1`
   - `https://<proje-adin>.vercel.app/vehicles?hat=all`
