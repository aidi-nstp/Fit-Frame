# FitFrame

**FitFrame** ialah aplikasi web yang membantu penyunting dan wartawan menyesuaikan panjang artikel berita mengikut had patah perkataan *frame* susun atur surat khabar dengan pantas dan tepat.

## Pautan Aplikasi

Anda boleh terus mencuba dan menggunakan aplikasi ini melalui pautan berikut:

- **Buka Aplikasi FitFrame:** https://ais-pre-tf3ahlzoqnsa6pn46bochv-997358227502.asia-northeast1.run.app

---

## Apa yang FitFrame Boleh Lakukan?

1. **Tampal & Kira Perkataan Secara Terus**
   - Tampal artikel berita penuh ke dalam ruang input dan lihat jumlah patah perkataan asal secara automatik.
   - Pilih sasaran panjang yang dikehendaki: **500**, **750**, **1,000** perkataan, atau masukkan jumlah pilihan sendiri pada ruangan **Lain-lain**.

2. **Semakan Sebelah-Menyebelah (*Side-by-Side*)**
   - Bandingkan **Artikel Asal** dengan **Hasil Olahan** dalam satu paparan yang jelas.
   - Sunting sendiri teks hasil olahan jika perlu — kiraan perkataan dan status (**Muat Frame** atau **Melebihi Had**) akan dikemas kini serta-merta.
   - Klik **Olah Semula** untuk mendapatkan versi suntingan yang berbeza, atau klik **Salin Teks** untuk terus menampalnya ke dalam susun atur.

3. **Sejarah Olahan**
   - Semua artikel yang telah diproses disimpan secara automatik supaya mudah dirujuk semula.
   - Tapis rekod mengikut status (**Semua**, **Muat Frame**, atau **Melebihi Had**), buka semula artikel untuk disunting, atau salin teks dengan satu klik.

4. **Mesra Telefon Bimbit, Dwibahasa & Tema Cerah/Gelap**
   - Paparan dilaraskan secara automatik untuk komputer dan telefon pintar.
   - Boleh ditukar antara bahasa **BM / EN** serta **Mod Cerah / Mod Gelap** pada bila-bila masa.

---

## Cara Menggunakan Aplikasi (Untuk Pengguna)

1. Buka [pautan aplikasi FitFrame](https://ais-pre-tf3ahlzoqnsa6pn46bochv-997358227502.asia-northeast1.run.app).
2. Tampal teks artikel berita anda ke dalam kotak teks utama.
3. Pilih sasaran patah perkataan (**500**, **750**, **1,000**, atau isi jumlah **Lain-lain**).
4. Tekan butang **Olah Artikel**.
5. Semak hasilnya di sebelah kanan, buat suntingan kecil jika perlu, dan tekan **Salin Teks** apabila sudah sedia untuk dimasukkan ke dalam *layout*.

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
- **Alat Bina:** Vite
