# 🀄 Domino Multiplayer

Arkadaşlarınla online domino oyna! Oda kur, kodu paylaş, oyna. **Sıfır kayıt, sıfır şifre.**

## 🚀 Kurulum (2 adım)

```bash
# 1. Paketleri kur
npm install

# 2. Sunucuyu + frontend'i başlat (tek komut)
npm run dev:all
```

Aç: [http://localhost:3000](http://localhost:3000)

## 🎮 Nasıl Oynanır?

1. İsmini gir, **Oda Kur**'a tıkla
2. 6 haneli oda kodunu arkadaşlarına gönder
3. Onlar **Odaya Katıl**'dan gelsin
4. Herkes gelince **Oyunu Başlat**
5. Taş seç, sola/sağa oyna!

## 🌍 Deploy (Ücretsiz)

### Frontend → Vercel
```bash
npx vercel
```
Ortam değişkeni ekle: `NEXT_PUBLIC_WS_URL` = WebSocket sunucunun URL'si

### WebSocket Sunucu → Render.com (ücretsiz)
1. [Render](https://render.com)'a git
2. New Web Service → repo'yu bağla
3. Build: `npm install`
4. Start: `npx tsx server/index.ts`
5. URL'yi al, Vercel'de `NEXT_PUBLIC_WS_URL` olarak ayarla

## 🛠️ Teknoloji

- **Next.js 16** + TypeScript + Tailwind
- **WebSocket** (ws) - gerçek zamanlı haberleşme
- **Vercel** + **Render** - tamamen ücretsiz hosting
