/* RELOV — data contoh untuk slice UI.
   Nanti diganti respons API GAS (action: home, listings.search, dst). */
const NOW = Date.now();
const HOUR = 3600e3;

const SPECIES = {
  'ball-python':    { n: ['Ball Python', 'Ball Python'], latin: 'Python regius', kind: 'snake', col: ['#8A5A2B', '#2E2117'] },
  'leopard-gecko':  { n: ['Leopard Gecko', 'Leopard Gecko'], latin: 'Eublepharis macularius', kind: 'gecko', col: ['#F2C14E', '#3B2F23'] },
  'hognose':        { n: ['Hognose Barat', 'Western Hognose'], latin: 'Heterodon nasicus', kind: 'snake', col: ['#B98B5E', '#5C3B22'] },
  'crested-gecko':  { n: ['Crested Gecko', 'Crested Gecko'], latin: 'Correlophus ciliatus', kind: 'gecko', col: ['#C8793A', '#F1D7A6'] },
  'corn-snake':     { n: ['Corn Snake', 'Corn Snake'], latin: 'Pantherophis guttatus', kind: 'snake', col: ['#E0662F', '#9E2F22'] },
  'bearded-dragon': { n: ['Bearded Dragon', 'Bearded Dragon'], latin: 'Pogona vitticeps', kind: 'lizard', col: ['#D9A35B', '#8C5A2E'] }
};

/* Hewan (sheet Listings, tipe = hewan) */
const LISTINGS = [
  { id: 'RLV-BP-26-0151', code: 'RLV-BP-26-0151', sp: 'ball-python', name: ['Pastel Clown', 'Pastel Clown'], genes: ['Pastel', 'Clown'], sex: 'M', w: 420, hatch: '2026-03-14', price: 6500000, disc: 0, sire: 'RLV-B01', dam: 'RLV-B02', col: ['#E8C25A', '#6B4423'], added: '2026-11-30',
    desc: ['Pejantan Pastel Clown dengan pola clown yang bersih dan warna kuning cerah. Makan frozen-thawed (F/T) tikus ukuran hopper setiap 7 hari.', 'Male Pastel Clown with a clean clown pattern and bright yellow tones. Eats frozen-thawed (F/T) hopper mice every 7 days.'] },
  { id: 'RLV-BP-26-0122', code: 'RLV-BP-26-0122', sp: 'ball-python', name: ['Banana Enchi', 'Banana Enchi'], genes: ['Banana', 'Enchi'], sex: 'F', w: 610, hatch: '2026-01-22', price: 4200000, disc: 10, sire: 'RLV-B03', dam: 'RLV-B04', col: ['#F3DC9A', '#B48A73'], added: '2026-11-26',
    desc: ['Betina Banana Enchi, badan tebal dan aktif. Cocok untuk proyek Banana.', 'Female Banana Enchi, thick-bodied and active. A good start for a Banana project.'] },
  { id: 'RLV-BP-26-0140', code: 'RLV-BP-26-0140', sp: 'ball-python', name: ['Piebald', 'Piebald'], genes: ['Piebald'], sex: 'M', w: 380, hatch: '2026-04-02', price: 3000000, disc: 0, sire: 'RLV-B05', dam: 'RLV-B06', col: ['#FFFFFF', '#7A4E26'], added: '2026-11-28',
    desc: ['Piebald jantan dengan persentase putih sekitar 50%.', 'Male piebald with roughly 50% white.'] },
  { id: 'RLV-BP-25-0388', code: 'RLV-BP-25-0388', sp: 'ball-python', name: ['Normal het Clown', 'Normal het Clown'], genes: ['het Clown'], sex: 'F', w: 900, hatch: '2025-09-10', price: 950000, disc: 20, sire: 'RLV-B07', dam: 'RLV-B08', col: ['#8A5A2B', '#2E2117'], added: '2026-11-12',
    desc: ['Betina normal het Clown 100% dari pasangan Clown × Normal.', 'Female normal, 100% het Clown from a Clown × Normal pairing.'] },
  { id: 'RLV-LG-26-0031', code: 'RLV-LG-26-0031', sp: 'leopard-gecko', name: ['Tremper Albino', 'Tremper Albino'], genes: ['Tremper Albino'], sex: 'M', w: 48, hatch: '2026-05-18', price: 450000, disc: 0, sire: 'RLV-L01', dam: 'RLV-L02', col: ['#F6D27A', '#C9894A'], added: '2026-12-01',
    desc: ['Leopard gecko Tremper Albino, makan jangkrik dan ulat hongkong.', 'Tremper Albino leopard gecko, eats crickets and mealworms.'] },
  { id: 'RLV-LG-26-0036', code: 'RLV-LG-26-0036', sp: 'leopard-gecko', name: ['Mack Snow Eclipse', 'Mack Snow Eclipse'], genes: ['Mack Snow', 'Eclipse'], sex: 'F', w: 52, hatch: '2026-05-30', price: 650000, disc: 0, sire: 'RLV-L03', dam: 'RLV-L04', col: ['#EDEDE6', '#2B2A28'], added: '2026-11-29',
    desc: ['Mack Snow Eclipse dengan mata hitam penuh (solid eye).', 'Mack Snow Eclipse with fully black (solid) eyes.'] },
  { id: 'RLV-HN-26-0012', code: 'RLV-HN-26-0012', sp: 'hognose', name: ['Anaconda het Albino', 'Anaconda het Albino'], genes: ['Anaconda', 'het Albino'], sex: 'M', w: 120, hatch: '2026-02-08', price: 2800000, disc: 0, sire: 'RLV-H01', dam: 'RLV-H02', col: ['#C9A57A', '#4E3420'], added: '2026-11-20',
    desc: ['Hognose Anaconda dengan bercak tereduksi, het Albino 100%.', 'Anaconda hognose with reduced blotches, 100% het Albino.'] },
  { id: 'RLV-HN-26-0015', code: 'RLV-HN-26-0015', sp: 'hognose', name: ['Albino', 'Albino'], genes: ['Albino'], sex: 'F', w: 95, hatch: '2026-02-20', price: 3200000, disc: 15, sire: 'RLV-H01', dam: 'RLV-H03', col: ['#F4D9B0', '#E08A5A'], added: '2026-11-18',
    desc: ['Hognose albino betina, warna oranye-krem dengan mata merah muda.', 'Female albino hognose, orange-cream with pink eyes.'] },
  { id: 'RLV-CG-26-0007', code: 'RLV-CG-26-0007', sp: 'crested-gecko', name: ['Harlequin', 'Harlequin'], genes: ['Harlequin'], sex: 'U', w: 18, hatch: '2026-06-15', price: 850000, disc: 0, sire: 'RLV-C01', dam: 'RLV-C02', col: ['#B3612C', '#F4E0B5'], added: '2026-11-27',
    desc: ['Crested gecko harlequin dengan pola krem tebal di kaki dan sisi badan. Jenis kelamin belum terlihat.', 'Harlequin crested gecko with heavy cream on legs and sides. Not yet sexable.'] },
  { id: 'RLV-CS-26-0044', code: 'RLV-CS-26-0044', sp: 'corn-snake', name: ['Amel Motley', 'Amel Motley'], genes: ['Amel', 'Motley'], sex: 'F', w: 85, hatch: '2026-03-03', price: 480000, disc: 0, sire: 'RLV-K01', dam: 'RLV-K02', col: ['#F08A4B', '#F5D0B5'], added: '2026-11-25',
    desc: ['Corn snake Amel Motley, jinak dan mudah dirawat untuk pemula.', 'Amel Motley corn snake, docile and beginner friendly.'] },
  { id: 'RLV-BD-26-0009', code: 'RLV-BD-26-0009', sp: 'bearded-dragon', name: ['Hypo Translucent', 'Hypo Translucent'], genes: ['Hypo', 'Translucent'], sex: 'M', w: 210, hatch: '2026-04-11', price: 1750000, disc: 0, sire: 'RLV-D01', dam: 'RLV-D02', col: ['#EBC48A', '#C77B3E'], added: '2026-11-22',
    desc: ['Bearded dragon Hypo Translucent, warna pucat cerah.', 'Hypo Translucent bearded dragon with bright pale colours.'] },
  { id: 'RLV-BP-26-0133', code: 'RLV-BP-26-0133', sp: 'ball-python', name: ['Mojave Pinstripe', 'Mojave Pinstripe'], genes: ['Mojave', 'Pinstripe'], sex: 'M', w: 300, hatch: '2026-04-20', price: 1500000, disc: 0, sire: 'RLV-B09', dam: 'RLV-B10', col: ['#B08758', '#3A2A1E'], added: '2026-11-24',
    desc: ['Mojave Pinstripe jantan dengan garis punggung tipis.', 'Male Mojave Pinstripe with a thin dorsal stripe.'] }
];

/* Perlengkapan & feeder (sheet Listings, tipe = perlengkapan) */
const SUPPLIES = [
  { id: 'SUP-101', kind: 'frozen', name: ['Tikus beku pinky (isi 10)', 'Frozen pinky mice (10 pcs)'], price: 35000, disc: 0, stock: 120, added: '2026-11-30' },
  { id: 'SUP-102', kind: 'frozen', name: ['Tikus beku hopper (isi 10)', 'Frozen hopper mice (10 pcs)'], price: 55000, disc: 10, stock: 64, added: '2026-11-28' },
  { id: 'SUP-103', kind: 'insect', name: ['Jangkrik hidup 100 g', 'Live crickets 100 g'], price: 25000, disc: 0, stock: 40, added: '2026-12-01' },
  { id: 'SUP-104', kind: 'thermo', name: ['Thermostat digital 1000 W', 'Digital thermostat 1000 W'], price: 185000, disc: 15, stock: 12, added: '2026-11-15' },
  { id: 'SUP-105', kind: 'mat', name: ['Heat mat 28 W', 'Heat mat 28 W'], price: 95000, disc: 0, stock: 25, added: '2026-11-10' },
  { id: 'SUP-106', kind: 'rack', name: ['Rak kandang 6 slot', '6-slot enclosure rack'], price: 1450000, disc: 0, stock: 3, added: '2026-11-05' },
  { id: 'SUP-107', kind: 'hide', name: ['Hide box batu (M)', 'Rock hide (M)'], price: 65000, disc: 0, stock: 30, added: '2026-11-02' },
  { id: 'SUP-108', kind: 'substrate', name: ['Substrat aspen 4 L', 'Aspen substrate 4 L'], price: 70000, disc: 0, stock: 18, added: '2026-10-28' }
];

/* Lelang (sheet Auctions + Bids) */
const AUCTIONS = {
  'RLV-BP-26-0140': { start: 3000000, step: 100000, end: NOW + 0.6 * HOUR, bids: [{ u: 'Ra***a', v: 3400000, m: 12 }, { u: 'Di***o', v: 3300000, m: 25 }, { u: 'Ra***a', v: 3100000, m: 70 }] },
  'RLV-LG-26-0036': { start: 600000, step: 25000, end: NOW + 3.2 * HOUR, bids: [{ u: 'Fe***i', v: 700000, m: 40 }, { u: 'Ag***s', v: 650000, m: 95 }] },
  'RLV-CG-26-0007': { start: 800000, step: 50000, end: NOW + 20 * HOUR, bids: [{ u: 'Me***a', v: 850000, m: 180 }] },
  'RLV-BP-26-0133': { start: 1500000, step: 50000, end: NOW + 46 * HOUR, bids: [] }
};

/* Morphpedia (sheet Morphs) */
const MORPHS = [
  { sp: 'ball-python', n: 'Pastel', t: 'codom', col: ['#E3C15A', '#5E3E1E'], d: ['Menerangkan warna kuning dan memudarkan pola gelap. Bentuk super (Super Pastel) lebih terang lagi.', 'Brightens yellow and fades dark pattern. The super form (Super Pastel) is even brighter.'] },
  { sp: 'ball-python', n: 'Mojave', t: 'codom', col: ['#B08758', '#3A2A1E'], d: ['Pola lebih bersih dengan "keyhole" khas. Super Mojave menghasilkan Blue Eyed Leucistic.', 'Cleaner pattern with typical keyholes. Super Mojave produces a Blue Eyed Leucistic.'] },
  { sp: 'ball-python', n: 'Enchi', t: 'codom', col: ['#D89B45', '#4A2F18'], d: ['Warna oranye lebih kuat dengan sisi badan yang terang.', 'Stronger orange with bright flanks.'] },
  { sp: 'ball-python', n: 'Yellow Belly', t: 'codom', col: ['#9C7444', '#2E2117'], d: ['Perut lebih bersih dan sisi badan bergaris halus. Super-nya disebut Ivory.', 'Cleaner belly and fine flank markings. Its super form is called Ivory.'] },
  { sp: 'ball-python', n: 'Banana', t: 'codom', col: ['#F3DC9A', '#B48A73'], d: ['Warna krem-kuning dengan bintik gelap yang muncul seiring umur. Pewarisannya cenderung terkait jenis kelamin induk (male maker / female maker).', 'Cream-yellow with dark freckles that appear with age. Inheritance tends to follow the parent\'s sex (male maker / female maker).'] },
  { sp: 'ball-python', n: 'Pinstripe', t: 'dom', col: ['#B9925F', '#3A2A1E'], d: ['Pola menipis menjadi garis-garis halus di punggung.', 'Pattern reduces to fine lines along the back.'] },
  { sp: 'ball-python', n: 'Clown', t: 'rec', col: ['#D6A04A', '#5A3A1A'], d: ['Garis punggung tebal dan pola kepala tereduksi. Perlu dua salinan gen.', 'Bold dorsal stripe and reduced head pattern. Needs two copies of the gene.'] },
  { sp: 'ball-python', n: 'Piebald', t: 'rec', col: ['#FFFFFF', '#7A4E26'], d: ['Bagian putih tanpa pigmen dengan pola normal di sela-selanya.', 'Unpigmented white areas with normal pattern in between.'] },
  { sp: 'ball-python', n: 'Albino', t: 'rec', col: ['#FFF3C4', '#F2B544'], d: ['Tanpa pigmen hitam: kuning dan putih dengan mata merah muda.', 'No black pigment: yellow and white with pink eyes.'] },
  { sp: 'ball-python', n: 'Axanthic', t: 'rec', col: ['#B8B8B0', '#2E2E2B'], d: ['Tanpa pigmen kuning sehingga tampil abu-abu dan hitam. Ada beberapa garis (line) yang tidak saling cocok.', 'No yellow pigment, so it looks grey and black. Several lines exist that are not compatible with each other.'] },
  { sp: 'leopard-gecko', n: 'Tremper Albino', t: 'rec', col: ['#F6D27A', '#C9894A'], d: ['Albino dengan bercak coklat muda. Tidak cocok dengan strain albino lain (Bell, Rainwater).', 'Albino with light brown spots. Not compatible with other albino strains (Bell, Rainwater).'] },
  { sp: 'leopard-gecko', n: 'Mack Snow', t: 'codom', col: ['#EDEDE6', '#2B2A28'], d: ['Mengurangi warna kuning menjadi putih-abu. Super Snow tampil hampir tanpa pola.', 'Reduces yellow to white-grey. Super Snow looks almost patternless.'] },
  { sp: 'leopard-gecko', n: 'Eclipse', t: 'rec', col: ['#E9D27A', '#3B2F23'], d: ['Mata hitam penuh atau sebagian, kadang hidung putih.', 'Fully or partly black eyes, sometimes a white nose.'] },
  { sp: 'hognose', n: 'Albino', t: 'rec', col: ['#F4D9B0', '#E08A5A'], d: ['Tanpa pigmen hitam, warna oranye-krem.', 'No black pigment, orange-cream colour.'] },
  { sp: 'hognose', n: 'Anaconda', t: 'codom', col: ['#C9A57A', '#4E3420'], d: ['Bercak tereduksi; bentuk super-nya (Superconda) hampir polos.', 'Reduced blotches; its super form (Superconda) is nearly patternless.'] },
  { sp: 'hognose', n: 'Toffeebelly', t: 'rec', col: ['#D8B28A', '#8A6448'], d: ['Perut berwarna karamel dengan warna badan yang lebih lembut.', 'Caramel belly with softer body colour.'] },
  { sp: 'corn-snake', n: 'Amel', t: 'rec', col: ['#F08A4B', '#F5D0B5'], d: ['Albino pada corn snake: merah-oranye dan putih.', 'Albino corn snake: red-orange and white.'] },
  { sp: 'corn-snake', n: 'Motley', t: 'rec', col: ['#E0662F', '#F2C8A8'], d: ['Bercak punggung tersambung atau menjadi bulatan kecil.', 'Dorsal blotches joined or reduced to small dots.'] },
  { sp: 'crested-gecko', n: 'Harlequin', t: 'poly', col: ['#B3612C', '#F4E0B5'], d: ['Sifat poligenik: banyak pola krem di sisi badan dan kaki.', 'Polygenic trait: heavy cream pattern on sides and legs.'] },
  { sp: 'bearded-dragon', n: 'Hypo', t: 'rec', col: ['#EBC48A', '#C77B3E'], d: ['Pigmen gelap berkurang, kuku bening.', 'Reduced dark pigment, clear nails.'] },
  { sp: 'bearded-dragon', n: 'Translucent', t: 'rec', col: ['#F0D3A0', '#C77B3E'], d: ['Sisik semi-transparan dan mata gelap saat dewasa.', 'Semi-translucent scales and dark eyes as adults.'] }
];

/* Gen yang tersedia di Genetic Calculator (Ball Python) */
const GENES = [
  { k: 'Pastel', t: 'codom', sup: 'Super Pastel' },
  { k: 'Mojave', t: 'codom', sup: 'Super Mojave (BEL)' },
  { k: 'Enchi', t: 'codom', sup: 'Super Enchi' },
  { k: 'Yellow Belly', t: 'codom', sup: 'Ivory' },
  { k: 'Pinstripe', t: 'dom' },
  { k: 'Clown', t: 'rec' },
  { k: 'Piebald', t: 'rec' },
  { k: 'Albino', t: 'rec' },
  { k: 'Axanthic (VPI)', t: 'rec' }
];

/* Panduan Keeping (sheet Articles) */
const ARTICLES = [
  { slug: 'ball-python', sp: 'ball-python', min: 6, t: ['Merawat Ball Python untuk pemula', 'Ball Python care for beginners'],
    s: ['Kandang, suhu, kelembapan, dan pola makan dasar.', 'Enclosure, temperature, humidity and feeding basics.'],
    body: [
      [['Kandang', 'Rak atau kandang tertutup dengan dua hide (sisi hangat dan sisi sejuk). Ukuran mengikuti panjang ular; anakan lebih tenang di box kecil.'],
       ['Suhu', 'Hot spot sekitar 31–32 °C, sisi sejuk 26–28 °C. Selalu pakai thermostat; heat mat tanpa thermostat bisa membuat luka bakar.'],
       ['Kelembapan', 'Sekitar 50–60 %, naikkan menjelang ganti kulit. Sediakan mangkuk air bersih.'],
       ['Pakan', 'Tikus beku yang dicairkan (F/T) dengan lebar kurang lebih sama dengan bagian badan terlebar. Anakan tiap 5–7 hari, dewasa tiap 10–14 hari.'],
       ['Kapan ke dokter hewan', 'Napas berbunyi, lendir di mulut, tidak makan lebih dari 2 bulan disertai penurunan berat, atau ganti kulit yang tertinggal berulang.']],
      [['Enclosure', 'A rack tub or closed enclosure with two hides (warm side and cool side). Size follows the snake; hatchlings settle better in small tubs.'],
       ['Temperature', 'Hot spot around 31–32 °C, cool side 26–28 °C. Always use a thermostat; an unregulated heat mat can cause burns.'],
       ['Humidity', 'About 50–60 %, raised before a shed. Keep a clean water bowl.'],
       ['Feeding', 'Frozen-thawed (F/T) rodents about as wide as the widest part of the body. Juveniles every 5–7 days, adults every 10–14 days.'],
       ['When to see a vet', 'Wheezing, mucus in the mouth, refusing food for over 2 months with weight loss, or repeated stuck sheds.']]
    ] },
  { slug: 'leopard-gecko', sp: 'leopard-gecko', min: 5, t: ['Dasar perawatan Leopard Gecko', 'Leopard Gecko basics'],
    s: ['Suhu lantai, kalsium, dan serangga pakan.', 'Floor heat, calcium and feeder insects.'],
    body: [
      [['Kandang', 'Kandang horizontal dengan hide hangat, hide sejuk, dan hide lembap untuk ganti kulit.'],
       ['Suhu', 'Permukaan hangat sekitar 32–34 °C, sisi sejuk 24–27 °C, diatur dengan thermostat.'],
       ['Pakan', 'Jangkrik atau ulat seukuran jarak antar mata. Taburi kalsium + D3 sesuai jadwal.'],
       ['Kebiasaan', 'Aktif malam hari; ekor yang gemuk menandakan cadangan lemak yang baik.']],
      [['Enclosure', 'A horizontal enclosure with a warm hide, a cool hide and a humid hide for shedding.'],
       ['Temperature', 'Warm surface about 32–34 °C, cool side 24–27 °C, set by a thermostat.'],
       ['Feeding', 'Crickets or worms about the size of the space between the eyes. Dust with calcium + D3 on schedule.'],
       ['Habits', 'Active at night; a plump tail shows good fat reserves.']]
    ] },
  { slug: 'pengiriman', sp: null, min: 3, t: ['Menerima reptil dari pengiriman', 'Receiving a shipped reptile'],
    s: ['Yang perlu disiapkan sebelum paket datang.', 'What to prepare before the parcel arrives.'],
    body: [
      [['Sebelum datang', 'Siapkan kandang dengan suhu stabil minimal sehari sebelumnya.'],
       ['Video unboxing', 'Rekam dari paket masih tertutup sampai hewan terlihat. Video ini syarat komplain.'],
       ['Hari pertama', 'Biarkan hewan beradaptasi 5–7 hari sebelum diberi makan dan jangan terlalu sering dipegang.']],
      [['Before arrival', 'Set up the enclosure with stable temperatures at least a day ahead.'],
       ['Unboxing video', 'Record from the sealed parcel until the animal is visible. The video is required for a claim.'],
       ['First days', 'Let the animal settle for 5–7 days before feeding and avoid handling it often.']]
    ] }
];

/* Pesanan contoh (sheet Orders, Payments, Shipments) */
const ORDERS = [
  { id: 'ORD-261128-K2QZ', date: '2026-11-28', items: [{ id: 'RLV-LG-26-0031', qty: 1 }, { id: 'SUP-103', qty: 2 }], ship: 42000, courier: ['Kurir hewan (travel)', 'Live-animal courier (travel)'], resi: 'TRV-88231904', st: 3,
    track: [['2026-11-30 08:10', ['Paket diterima kurir di Bekasi', 'Parcel picked up in Bekasi']], ['2026-11-30 19:40', ['Dalam perjalanan ke Bandung', 'On the way to Bandung']], ['2026-12-01 06:55', ['Tiba di agen Bandung', 'Arrived at the Bandung agent']]] },
  { id: 'ORD-261202-7HJD', date: '2026-12-02', items: [{ id: 'SUP-102', qty: 1 }], ship: 18000, courier: ['JNE REG', 'JNE REG'], resi: '', st: 0, track: [] }
];
const ORDER_STEPS = [['Menunggu pembayaran', 'Awaiting payment'], ['Dibayar', 'Paid'], ['Dikemas', 'Packed'], ['Dikirim', 'Shipped'], ['Diterima', 'Received'], ['Selesai', 'Completed']];

/* Koleksi pembeli (sheet Collections, KeeperLogs, Certificates) — dipakai server tiruan demo-api.js */
const COLLECTION = [
  { id: 'COL-1', nick: 'Kuning', sp: 'ball-python', morph: 'Pastel het Clown', sex: 'M', hatch: '2026-04-09', code: 'RLV-BP-26-0098', src: 'relov', cert: 'RLV7Q2K9XA', col: ['#E3C15A', '#5E3E1E'],
    sire: 'RLV-B01', dam: 'RLV-B02',
    logs: [
      { d: '2026-06-01', t: 'weight', v: 180 }, { d: '2026-07-01', t: 'weight', v: 236 }, { d: '2026-08-01', t: 'weight', v: 298 },
      { d: '2026-09-01', t: 'weight', v: 352 }, { d: '2026-10-01', t: 'weight', v: 405 }, { d: '2026-11-01', t: 'weight', v: 462 },
      { d: '2026-11-14', t: 'shed', v: '', n: 'Ganti kulit utuh' },
      { d: '2026-11-24', t: 'feed', v: '', n: 'Tikus hopper F/T, dimakan' },
      { d: '2026-12-01', t: 'weight', v: 515 },
      { d: '2026-12-01', t: 'feed', v: '', n: 'Tikus hopper F/T, dimakan' }
    ] },
  { id: 'COL-2', nick: 'Mochi', sp: 'leopard-gecko', morph: 'Mack Snow', sex: 'F', hatch: '2026-03-21', code: 'RLV-LG-26-0019', src: 'relov', cert: 'RLVM4C8T2B', col: ['#EDEDE6', '#2B2A28'],
    sire: 'RLV-L03', dam: 'RLV-L05',
    logs: [{ d: '2026-09-01', t: 'weight', v: 28 }, { d: '2026-10-01', t: 'weight', v: 36 }, { d: '2026-11-01', t: 'weight', v: 43 }, { d: '2026-12-01', t: 'weight', v: 49 }] },
  { id: 'COL-3', nick: 'Tora', sp: 'corn-snake', morph: 'Normal', sex: 'M', hatch: '2025-11-02', code: 'RLV-USR-K7P2QD', src: 'luar', cert: null, col: ['#E0662F', '#9E2F22'], sire: '', dam: '',
    logs: [{ d: '2026-10-01', t: 'weight', v: 140 }, { d: '2026-11-01', t: 'weight', v: 158 }, { d: '2026-12-01', t: 'weight', v: 171 }] }
];

const CERTS = {
  RLV7Q2K9XA: { col: 'COL-1', owner: 'Rara W.', issued: '2026-05-20', status: 'valid' },
  RLVM4C8T2B: { col: 'COL-2', owner: 'Rara W.', issued: '2026-08-12', status: 'valid' }
};

/* Induk ReLov (sheet Breeders) — sumber silsilah sampai 8 generasi. [kode, nama, spesies, morph, sex, tetas, sire, dam] */
const BREEDERS = [
  ['RLV-B01', 'Sunny', 'ball-python', 'Pastel Clown', 'M', '2021-03-02', 'RLV-B11', 'RLV-B12'], ['RLV-B02', 'Coco', 'ball-python', 'Clown', 'F', '2020-11-20', 'RLV-B13', 'RLV-B14'],
  ['RLV-B11', 'Lemon', 'ball-python', 'Pastel het Clown', 'M', '2018-04-10', 'RLV-B21', 'RLV-B22'], ['RLV-B12', 'Joker', 'ball-python', 'Clown', 'F', '2018-02-01', 'RLV-B23', 'RLV-B24'],
  ['RLV-B13', 'Bozo', 'ball-python', 'Clown', 'M', '2018-02-01', 'RLV-B23', 'RLV-B24'], ['RLV-B14', 'Mila', 'ball-python', 'Normal het Clown', 'F', '2017-12-15', 'RLV-B25', 'RLV-B24'],
  ['RLV-B21', 'Goldie', 'ball-python', 'Pastel', 'M', '2015-05-05', '', ''], ['RLV-B22', 'Ayu', 'ball-python', 'Normal het Clown', 'F', '2015-03-12', '', ''],
  ['RLV-B23', 'Pierrot', 'ball-python', 'Clown', 'M', '2014-09-30', '', ''], ['RLV-B24', 'Sekar', 'ball-python', 'Normal het Clown', 'F', '2014-07-21', '', ''],
  ['RLV-B25', 'Bima', 'ball-python', 'Normal', 'M', '2015-01-08', '', ''], ['RLV-B03', 'Kenari', 'ball-python', 'Banana', 'M', '2021-06-11', '', ''],
  ['RLV-B04', 'Jingga', 'ball-python', 'Enchi', 'F', '2020-08-19', '', ''], ['RLV-B05', 'Salju', 'ball-python', 'Piebald', 'M', '2021-01-25', '', ''],
  ['RLV-B06', 'Mega', 'ball-python', 'Normal het Piebald', 'F', '2020-04-03', '', ''], ['RLV-B07', 'Badut', 'ball-python', 'Clown', 'M', '2020-10-10', '', ''],
  ['RLV-B08', 'Laras', 'ball-python', 'Normal', 'F', '2019-12-01', '', ''], ['RLV-B09', 'Pasir', 'ball-python', 'Mojave', 'M', '2021-05-17', '', ''],
  ['RLV-B10', 'Garis', 'ball-python', 'Pinstripe', 'F', '2020-07-07', '', ''], ['RLV-L01', 'Tremor', 'leopard-gecko', 'Tremper Albino', 'M', '2023-04-01', '', ''],
  ['RLV-L02', 'Kiwi', 'leopard-gecko', 'Normal het Tremper Albino', 'F', '2023-05-12', '', ''], ['RLV-L03', 'Snowy', 'leopard-gecko', 'Mack Snow', 'M', '2023-02-20', '', ''],
  ['RLV-L04', 'Gerhana', 'leopard-gecko', 'Eclipse', 'F', '2023-03-08', '', ''], ['RLV-L05', 'Tutul', 'leopard-gecko', 'Normal', 'F', '2022-11-30', '', ''],
  ['RLV-H01', 'Oren', 'hognose', 'Albino', 'M', '2022-06-14', '', ''], ['RLV-H02', 'Ana', 'hognose', 'Anaconda', 'F', '2022-07-02', '', ''],
  ['RLV-H03', 'Persik', 'hognose', 'Albino', 'F', '2022-05-28', '', ''], ['RLV-C01', 'Harley', 'crested-gecko', 'Harlequin', 'M', '2023-01-15', '', ''],
  ['RLV-C02', 'Quinn', 'crested-gecko', 'Harlequin', 'F', '2023-02-02', '', ''], ['RLV-K01', 'Api', 'corn-snake', 'Amel', 'M', '2022-04-04', '', ''],
  ['RLV-K02', 'Belang', 'corn-snake', 'Motley', 'F', '2022-03-19', '', ''], ['RLV-D01', 'Naga', 'bearded-dragon', 'Hypo Translucent', 'M', '2022-09-09', '', ''],
  ['RLV-D02', 'Pasha', 'bearded-dragon', 'Hypo het Translucent', 'F', '2022-08-21', '', '']
];

/* Chat contoh (sheet Chats) */
const CHAT = [
  { me: false, m: 600, x: ['Halo Kak Rara, ada yang bisa kami bantu?', 'Hi Rara, how can we help?'] },
  { me: true, m: 540, x: ['Pastel Clown yang RLV-BP-26-0151 masih ada? Sudah makan berapa kali?', 'Is the Pastel Clown RLV-BP-26-0151 still available? How many feeds so far?'], ref: 'RLV-BP-26-0151' },
  { me: false, m: 530, x: ['Masih ada Kak. Sudah makan 9 kali berturut-turut tanpa menolak, catatannya bisa dilihat di lampiran.', 'Still available. It has eaten 9 times in a row without refusing; the log is attached.'] }
];

/* Admin (contoh) */
const ADMIN = {
  kpi: [
    { k: ['Omzet Desember', 'December revenue'], v: 'Rp18.450.000', c: ['+12% vs pekan lalu', '+12% vs last week'] },
    { k: ['Pesanan perlu dikemas', 'Orders to pack'], v: '5', c: ['2 hewan hidup', '2 live animals'] },
    { k: ['Lelang berjalan', 'Live auctions'], v: '4', c: ['1 berakhir < 1 jam', '1 ends in < 1 hour'] },
    { k: ['Chat belum dibalas', 'Unanswered chats'], v: '3', c: ['terlama 42 menit', 'oldest 42 min'] }
  ],
  weeks: [[['26 Okt', '26 Oct'], 9.2], ['2 Nov', 12.4], ['9 Nov', 10.1], ['16 Nov', 15.8], ['23 Nov', 13.9], ['30 Nov', 18.5]],
  todo: [
    ['ORD-261203-Q8LM', ['Bayar lunas via QRIS, siap dikemas', 'Paid via QRIS, ready to pack']],
    ['ORD-261203-P1ZX', ['Transfer manual, cek bukti bayar', 'Manual transfer, check proof']],
    ['RLV-BP-26-0140', ['Lelang berakhir < 1 jam', 'Auction ends in < 1 hour']],
    ['RLV7Q2K9XA', ['Permintaan transfer kepemilikan', 'Ownership transfer request']]
  ]
};
