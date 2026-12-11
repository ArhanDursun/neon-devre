# Neon Devre

Neo-İstanbul'da geçen 3D cyberpunk bulmaca-macera oyunu. Bakım robotu Piksel, yapay zekâ ARIA'nın rehberliğinde 8 sektörü geçer; her sektörde ARIA'nın kayıp hafızasından bir parça saklıdır.

## GitHub Pages'te yayınlama
1. GitHub'da yeni bir **public** depo aç (ör. `neon-devre`), README ekleme.
2. Bu klasörde:
   ```powershell
   git init -b main
   git add .
   git commit -m "Neon Devre ilk sürüm"
   git remote add origin https://github.com/KULLANICI-ADIN/neon-devre.git
   git push -u origin main
   ```
3. **Settings → Pages**: *Deploy from a branch*, **main**, **/ (root)** → Save.
4. Oyun: `https://KULLANICI-ADIN.github.io/neon-devre/`

## iPhone'da ana ekrana ekleme
Adresi Safari'de aç → menüdeki **Ana ekrana ekle** → Paylaş → *Ana Ekrana Ekle* → *Ekle*. Ana ekrandan açınca tam ekran ve internetsiz çalışır. Telefon dik ya da yatay tutulabilir.

## Güncelleme
Dosyaları değiştirip yeniden gönderdiğinde `sw.js` içindeki `SURUM` değerini artır (`nd-v1` → `nd-v2`).

## Kontroller
- Telefon: ekrandaki yön tuşları ya da ekranda kaydırma; üstte geri al, yeniden başla, kamera döndür, ipucu, menü.
- Klavye: WASD / ok tuşları hareket · Q/E kamera · Z geri al · R yeniden başla · H ipucu · Esc menü.

## Yapı
- `logic.js` bulmaca kuralları ve çözücü, `levels.js` 8 bölüm (hepsi çözücüyle doğrulandı).
- `lib/` Three.js r160 (MIT lisansı, `lib/THREE-LICENSE.txt`).
