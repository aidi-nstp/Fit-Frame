import type { ArticleStructure, HistoryRecord } from '../types';

export const NSTP_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBkRu46bmunxyuRc7i4XHHdo7UM9eud5q4Ox1z0G8FAckrNij89eSUfppohmOMua_j8lpulBxGk3rWXmeXrk7y-0fk8AkujF0Szq9_A88vuSapkQvaYglrfzmWkQhvlBHxS8Zcz_trEEgPLkPPkACG2qhrrBqHv_fmGT_6AycmVCR8fHsbBTvqxCnAohlh3kj6H3PqCEMEOpuxoanW_fsFw4IAbgxs5lFBudo0AUvkM23UKNKZLx8EFZg';

export const DEFAULT_SAMPLE_TITLE =
  'Kuala Lumpur Perluas Rangkaian Bas Elektrik Menjelang 2027';

export const DEFAULT_SAMPLE_BODY = `KUALA LUMPUR — Kementerian Pengangkutan hari ini mengumumkan pelan fasa kedua untuk memperluas rangkaian bas elektrik di seluruh Lembah Klang menjelang suku keempat tahun 2027, sebagai langkah strategik mengurangkan kebergantungan kepada kenderaan berkuasa diesel serta menurunkan pelepasan karbon di pusat bandar raya.

Menteri Pengangkutan berkata sebanyak 350 unit bas elektrik baharu akan ditempatkan secara berperingkat di 28 laluan utama yang mempunyai kadar penumpang tertinggi, termasuk koridor Jalan Pahang, Jalan Klang Lama, Cheras, dan laluan penyambung ke stesen Transit Aliran Massa (MRT) serta Transit Aliran Ringan (LRT).

Menurut beliau, projek bernilai RM480 juta itu turut merangkumi pembinaan enam depoh pengecasan pantas berkapasiti tinggi di kawasan strategik sekitar ibu kota. Setiap depoh mampu mengecas sehingga 40 buah bas secara serentak dalam tempoh kurang daripada 45 minit menggunakan teknologi pengecasan pantas arus terus.

"Peralihan kepada bas elektrik bukan sekadar langkah kelestarian alam sekitar, malah meningkatkan keselesaan penumpang harian dengan perjalanan yang lebih senyap, lancar, dan menepati jadual waktu," katanya pada sidang akhbar selepas mempengerusikan mesyuarat jawatankuasa pengangkutan awam bandar di sini hari ini.

Berdasarkan rekod operasi semasa, penggunaan bas elektrik di laluan perintis sejak tahun lalu berjaya mengurangkan kos penyelenggaraan sebanyak 22 peratus berbanding bas diesel konvensional, di samping mencatatkan peningkatan jumlah penumpang harian sebanyak 18 peratus.

Pihak pengendali pengangkutan awam turut akan memperkenalkan sistem pemantauan bateri masa nyata yang disepadukan dengan pusat kawalan trafik berpusat bagi memastikan kekerapan perjalanan setiap 10 minit pada waktu puncak dapat dikekalkan tanpa gangguan teknikal.

Selain itu, program latihan semula sedang giat dijalankan bagi melatih lebih 600 pemandu dan juruteknik tempatan dalam pengendalian kenderaan elektrik voltan tinggi serta penyelenggaraan sistem kuasa bateri moden.`;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function parseBodyParagraphs(rawBody: string): string[] {
  const blocks = rawBody
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 1) {
    return blocks[0]
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }

  return blocks;
}

export function formatArticleToText(article: ArticleStructure): string {
  return [article.headline, ...article.paragraphs].filter(Boolean).join('\n\n');
}

export const SEED_HISTORY_RECORDS: HistoryRecord[] = [
  {
    id: 'seed-1',
    createdAtLabelMs: 'Hari ini, 14:25',
    createdAtLabelEn: 'Today, 14:25',
    desk: 'Meja Nasional',
    originalText: DEFAULT_SAMPLE_BODY,
    originalHeadline: DEFAULT_SAMPLE_TITLE,
    originalParagraphs: parseBodyParagraphs(DEFAULT_SAMPLE_BODY),
    originalWordCount: 1480,
    editedHeadline: DEFAULT_SAMPLE_TITLE,
    editedParagraphs: [
      'KUALA LUMPUR — Kementerian Pengangkutan melancarkan pelan fasa kedua melibatkan 350 unit bas elektrik baharu di seluruh Lembah Klang menjelang suku keempat 2027 bagi menggantikan kenderaan diesel secara berperingkat serta menurunkan pelepasan karbon di pusat bandar raya.',
      'Bas berkenaan akan beroperasi di 28 laluan berkeperluan tinggi termasuk koridor Jalan Pahang, Jalan Klang Lama, Cheras, dan laluan penyambung ke stesen MRT serta LRT. Projek bernilai RM480 juta itu turut merangkumi enam depoh pengecasan pantas yang mampu mengecas 40 bas serentak dalam tempoh kurang 45 minit.',
      'Rekod operasi perintis menunjukkan penjimatan kos penyelenggaraan sebanyak 22 peratus dan peningkatan penumpang harian sebanyak 18 peratus. Sistem pemantauan bateri masa nyata turut disepadukan bagi mengekalkan kekerapan perjalanan setiap 10 minit pada waktu puncak, disokong latihan semula untuk lebih 600 pemandu dan juruteknik tempatan.',
    ],
    editedWordCount: 995,
    targetWords: 1000,
    status: 'fit',
  },
  {
    id: 'seed-2',
    createdAtLabelMs: 'Hari ini, 11:40',
    createdAtLabelEn: 'Today, 11:40',
    desk: 'Meja Ekonomi',
    originalText:
      'GEORGE TOWN — Pulau Pinang terus mengukuhkan kedudukannya sebagai hab semikonduktor serantau apabila merekodkan pelaburan langsung asing dan domestik bernilai RM12.4 bilion bagi tempoh separuh pertama tahun ini.\n\nPelaburan terbaharu itu melibatkan pembinaan tiga fasiliti pembungkusan termaju dan ujian litar bersepadu di Taman Perindustrian Batu Kawan, sekali gus dijangka mewujudkan lebih 4,200 peluang pekerjaan berkemahiran tinggi dalam bidang kejuruteraan elektronik.',
    originalHeadline: 'Sektor Semikonduktor Pulau Pinang Catat Pelaburan Baharu RM12.4 Bilion',
    originalParagraphs: [
      'GEORGE TOWN — Pulau Pinang terus mengukuhkan kedudukannya sebagai hab semikonduktor serantau apabila merekodkan pelaburan langsung asing dan domestik bernilai RM12.4 bilion bagi tempoh separuh pertama tahun ini.',
      'Pelaburan terbaharu itu melibatkan pembinaan tiga fasiliti pembungkusan termaju dan ujian litar bersepadu di Taman Perindustrian Batu Kawan, sekali gus dijangka mewujudkan lebih 4,200 peluang pekerjaan berkemahiran tinggi dalam bidang kejuruteraan elektronik.',
    ],
    originalWordCount: 2340,
    editedHeadline: 'Sektor Semikonduktor Pulau Pinang Catat Pelaburan Baharu RM12.4 Bilion',
    editedParagraphs: [
      'GEORGE TOWN — Pulau Pinang merekodkan pelaburan bernilai RM12.4 bilion dalam sektor semikonduktor bagi separuh pertama tahun ini, dipacu pembinaan tiga fasiliti pembungkusan termaju di Taman Perindustrian Batu Kawan.',
      'Projek tersebut dijangka mewujudkan lebih 4,200 peluang pekerjaan berkemahiran tinggi serta memperkukuh rantaian bekalan komponen elektronik tempatan.',
    ],
    editedWordCount: 1960,
    targetWords: 2000,
    status: 'fit',
  },
  {
    id: 'seed-3',
    createdAtLabelMs: 'Semalam, 17:15',
    createdAtLabelEn: 'Yesterday, 17:15',
    desk: 'Meja Alam Sekitar',
    originalText:
      'KUANTAN — Program pemulihan pesisir pantai melibatkan penanaman semula 250,000 anak pokok bakau di sepanjang koridor Terengganu, Pahang, dan Kelantan dilancarkan hari ini bagi mengekang hakisan pantai.\n\nInisiatif lima tahun itu turut menggabungkan pemetaan satelit dan penglibatan komuniti nelayan tempatan untuk memastikan kadar kelangsungan hidup anak pokok melebihi 85 peratus.',
    originalHeadline: 'Pelan Pemulihan Ekosistem Paya Bakau Pantai Timur Dilancar',
    originalParagraphs: [
      'KUANTAN — Program pemulihan pesisir pantai melibatkan penanaman semula 250,000 anak pokok bakau di sepanjang koridor Terengganu, Pahang, dan Kelantan dilancarkan hari ini bagi mengekang hakisan pantai.',
      'Inisiatif lima tahun itu turut menggabungkan pemetaan satelit dan penglibatan komuniti nelayan tempatan untuk memastikan kadar kelangsungan hidup anak pokok melebihi 85 peratus.',
    ],
    originalWordCount: 1820,
    editedHeadline: 'Pelan Pemulihan Ekosistem Paya Bakau Pantai Timur Dilancar',
    editedParagraphs: [
      'KUANTAN — Program penanaman semula 250,000 anak pokok bakau di sepanjang pantai Terengganu, Pahang, dan Kelantan dilancarkan bagi membendung hakisan pesisir serta melindungi habitat marin.',
      'Pelaksanaan lima tahun itu menggabungkan pemantauan satelit dan penyertaan komuniti nelayan setempat bagi mengekalkan kadar kelangsungan hidup tanaman melebihi 85 peratus.',
    ],
    editedWordCount: 1045,
    targetWords: 1000,
    status: 'over',
  },
  {
    id: 'seed-4',
    createdAtLabelMs: 'Semalam, 15:05',
    createdAtLabelEn: 'Yesterday, 15:05',
    desk: 'Meja Sukan',
    originalText:
      'SHAH ALAM — Ketua jurulatih Selangor FC menegaskan skuadnya berada pada tahap kecergasan terbaik menjelang aksi Liga Super menentang pencabar terdekat di tempat lawan malam esok.\n\nKembalinya dua tonggak tengah daripada penggantungan dijangka memberi kelebihan taktikal bagi mengekalkan rekod tanpa kalah dalam lima perlawanan berturut-turut.',
    originalHeadline: 'Liga Super: Selangor Tekad Kekal Momentum Kemenangan di Tempat Lawan',
    originalParagraphs: [
      'SHAH ALAM — Ketua jurulatih Selangor FC menegaskan skuadnya berada pada tahap kecergasan terbaik menjelang aksi Liga Super menentang pencabar terdekat di tempat lawan malam esok.',
      'Kembalinya dua tonggak tengah daripada penggantungan dijangka memberi kelebihan taktikal bagi mengekalkan rekod tanpa kalah dalam lima perlawanan berturut-turut.',
    ],
    originalWordCount: 1150,
    editedHeadline: 'Liga Super: Selangor Tekad Kekal Momentum Kemenangan di Tempat Lawan',
    editedParagraphs: [
      'SHAH ALAM — Selangor FC menyasarkan kemenangan keenam berturut-turut dalam saingan Liga Super malam esok dengan kepulangan dua tonggak tengah yang kembali cergas.',
      'Barisan kejurulatihan menekankan disiplin bertahan serta kepantasan serangan balas untuk mengutip tiga mata penuh di gelanggang lawan.',
    ],
    editedWordCount: 988,
    targetWords: 1000,
    status: 'fit',
  },
  {
    id: 'seed-5',
    createdAtLabelMs: '12 Dis, 18:30',
    createdAtLabelEn: '12 Dec, 18:30',
    desk: 'Meja Bisnes',
    originalText:
      'KUALA LUMPUR — Kadar inflasi teras negara kekal stabil pada paras 1.9 peratus sepanjang suku ketiga, disokong oleh kestabilan harga barangan keperluan serta penyelarasan kos logistik.\n\nPenganalisis ekonomi menjangkakan dasar monetari semasa terus menyokong pertumbuhan penggunaan domestik sehingga awal tahun hadapan.',
    originalHeadline: 'Kadar Inflasi Teras Kekal Terkawal pada Suku Ketiga Tahun Ini',
    originalParagraphs: [
      'KUALA LUMPUR — Kadar inflasi teras negara kekal stabil pada paras 1.9 peratus sepanjang suku ketiga, disokong oleh kestabilan harga barangan keperluan serta penyelarasan kos logistik.',
      'Penganalisis ekonomi menjangkakan dasar monetari semasa terus menyokong pertumbuhan penggunaan domestik sehingga awal tahun hadapan.',
    ],
    originalWordCount: 3120,
    editedHeadline: 'Kadar Inflasi Teras Kekal Terkawal pada Suku Ketiga Tahun Ini',
    editedParagraphs: [
      'KUALA LUMPUR — Inflasi teras Malaysia kekal terkawal pada kadar 1.9 peratus bagi suku ketiga, didorong kestabilan bekalan makanan dan kos pengangkutan.',
      'Pakar ekonomi meramalkan dasar monetari akomodatif akan terus memacu permintaan domestik secara mampan memasuki tahun baharu.',
    ],
    editedWordCount: 2940,
    targetWords: 3000,
    status: 'fit',
  },
];
