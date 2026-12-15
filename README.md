# FitFrame

**FitFrame** ialah aplikasi web yang membantu penyunting dan wartawan menyesuaikan panjang artikel berita mengikut had patah perkataan *frame* susun atur surat khabar dengan pantas dan tepat.

## Pautan Aplikasi

Anda boleh terus mencuba dan menggunakan aplikasi ini melalui pautan berikut:

- **Buka Aplikasi FitFrame:** https://ais-pre-tf3ahlzoqnsa6pn46bochv-997358227502.asia-northeast1.run.app

---

## Apa yang FitFrame Boleh Lakukan?

1. **Tajuk Berasingan & Kiraan Perkataan Tepat**
   - Masukkan **Tajuk Artikel** di ruangan khas yang disediakan — tajuk **tidak dikira** dalam had patah perkataan isi berita.
   - Jika ruangan tajuk dibiarkan kosong, aplikasi akan menjana tajuk yang sesuai secara automatik berdasarkan isi artikel.
   - Tampal teks isi berita ke dalam ruang input dan lihat jumlah patah perkataan asal secara langsung.
   - Pilih sasaran panjang yang dikehendaki: **500**, **750**, **1,000** perkataan, atau masukkan jumlah pilihan sendiri pada ruangan **Lain-lain**.
   - Gunakan butang **Kosongkan** (*Clear*) untuk memadam tajuk, isi artikel, dan menetapkan semula sasaran kembali ke 500 perkataan dengan satu klik.

2. **Semakan Sebelah-Menyebelah (*Side-by-Side*)**
   - Bandingkan **Artikel Asal** dengan **Hasil Olahan** dalam satu paparan yang jelas.
   - Sunting sendiri tajuk dan teks hasil olahan jika perlu — kiraan perkataan isi dan status (**Muat Frame** atau **Melebihi Had**) akan dikemas kini serta-merta.
   - Klik **Olah Semula** untuk mendapatkan versi suntingan yang berbeza, atau klik **Salin Teks** untuk terus menampalnya ke dalam susun atur.

3. **Sejarah Olahan & Simpanan Awan Firebase**
   - Gunakan aplikasi terus tanpa log masuk (rekod disimpan di pelayar), atau klik **Log Masuk** menggunakan akaun Google untuk menyimpan sejarah olahan dan tetapan bahasa/tema anda ke awan (**Firebase Firestore**).
   - Tapis rekod mengikut status (**Semua**, **Muat Frame**, atau **Melebihi Had**), buka semula artikel untuk disunting, salin teks, padam rekod, atau muat 5 contoh artikel NSTP apabila sejarah awan masih kosong.

4. **Mesra Telefon Bimbit, Dwibahasa & Tema Cerah/Gelap**
   - Paparan dilaraskan secara automatik untuk komputer dan telefon pintar (lengkap dengan navigasi bawah dan tab mudah alih).
   - Boleh ditukar antara bahasa **BM / EN** serta **Mod Cerah / Mod Gelap** pada bila-bila masa.

---

## Cara Menggunakan Aplikasi (Untuk Pengguna)

1. Buka [pautan aplikasi FitFrame](https://ais-pre-tf3ahlzoqnsa6pn46bochv-997358227502.asia-northeast1.run.app).
2. *(Pilihan)* Klik **Log Masuk** di bahagian atas jika mahu menyimpan sejarah artikel anda ke akaun awan Firebase.
3. Masukkan **Tajuk Artikel** (atau biarkan kosong untuk dijana automatik) dan tampal teks isi berita ke dalam kotak utama. Anda boleh menekan **Kosongkan** pada bila-bila masa untuk bermula semula.
4. Pilih sasaran patah perkataan (**500**, **750**, **1,000**, atau isi jumlah **Lain-lain**).
5. Tekan butang **Olah Artikel**.
6. Semak hasilnya di sebelah kanan, buat suntingan kecil jika perlu, dan tekan **Salin Teks** apabila sudah sedia untuk dimasukkan ke dalam *layout*.

---

## Cara Jalankan Secara Lokal (Untuk Pembangun)

Jika anda ingin menjalankan projek ini di komputer sendiri selepas muat turun (*clone*) daripada GitHub:

### 1. Pasang pakej yang diperlukan

```bash
npm install
```

### 2. Tetapkan kunci API

Salin fail `.env.example` menjadi `.env`, kemudian masukkan kunci `GEMINI_API_KEY` anda:

```env
GEMINI_API_KEY="MASUKKAN_KUNCI_API_ANDA"
```

*(Nota: Konfigurasi projek Firebase disimpan dalam `firebase-applet-config.json` bersama peraturan keselamatan di `firestore.rules`.)*

### 3. Mulakan pelayan pembangunan (*development server*)

```bash
npm run dev
```

Kemudian buka pelayar web dan pergi ke `http://localhost:3000`.

### 4. Bina untuk pengeluaran (*production*)

```bash
npm run build
npm start
```

---

## Teknologi yang Digunakan

- **Antara Muka:** React, TypeScript, Tailwind CSS
- **Pelayan & Pemprosesan Teks:** Node.js, Express, `@google/genai`
- **Pangkalan Data & Pengesahan:** Firebase Firestore, Firebase Authentication (Google Sign-In)
- **Alat Bina:** Vite
