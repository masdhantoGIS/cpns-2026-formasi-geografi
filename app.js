let allData = [];
let visibleLimit = 50;
let onlyFav = false;
let favorites = new Set(JSON.parse(localStorage.getItem("sscasn_geo_favs") || "[]"));
let selectedInstansi = new Set();
let allInstansiStats = [];
let compareList = [];
let chartInstansiInstance = null;
let chartGajiInstance = null;

const formatRupiah = (num) => "Rp " + Number(num || 0).toLocaleString("id-ID");

const KOORDINAT_LOOKUP = {
  "JAKARTA PUSAT": [-6.1865, 106.8341], "JAKARTA SELATAN": [-6.2615, 106.8106],
  "JAKARTA TIMUR": [-6.2250, 106.9004], "JAKARTA BARAT": [-6.1674, 106.7637],
  "JAKARTA UTARA": [-6.1384, 106.8639], "BOGOR": [-6.5971, 106.8060],
  "DEPOK": [-6.4025, 106.7942], "TANGERANG": [-6.1783, 106.6319],
  "BEKASI": [-6.2383, 106.9756], "BANDUNG": [-6.9175, 107.6191],
  "CIREBON": [-6.7320, 108.5523], "SEMARANG": [-6.9667, 110.4167],
  "SURAKARTA": [-7.5755, 110.8243], "SOLO": [-7.5755, 110.8243],
  "PURWOKERTO": [-7.4314, 109.2478], "YOGYAKARTA": [-7.7956, 110.3695],
  "SLEMAN": [-7.7156, 110.3556], "SURABAYA": [-7.2575, 112.7521],
  "MALANG": [-7.9666, 112.6326], "JEMBER": [-8.1845, 113.6681],
  "BANYUWANGI": [-8.2192, 114.3691], "DENPASAR": [-8.6705, 115.2126],
  "MATARAM": [-8.5833, 116.1167], "LOMBOK TIMUR": [-8.5333, 116.5333],
  "KUPANG": [-10.1772, 123.6070], "LABUAN BAJO": [-8.4964, 119.8877],
  "MEDAN": [3.5952, 98.6722], "BANDA ACEH": [5.5483, 95.3238],
  "PADANG": [-0.9471, 100.4172], "PEKANBARU": [0.5071, 101.4478],
  "BATAM": [1.0456, 104.0305], "TANJUNGPINANG": [0.9188, 104.4554],
  "JAMBI": [-1.6101, 103.6131], "PALEMBANG": [-2.9761, 104.7754],
  "BENGKULU": [-3.7928, 102.2608], "BANDAR LAMPUNG": [-5.3971, 105.2668],
  "PANGKALPINANG": [-2.1316, 106.1169], "PONTIANAK": [-0.0263, 109.3425],
  "BETUNG KERIHUN": [1.1333, 113.3167], "KAPUAS HULU": [0.8167, 112.8000],
  "PALANGKARAYA": [-2.2161, 113.9139], "BANJARMASIN": [-3.3186, 114.5944],
  "BANJARBARU": [-3.4425, 114.8325], "SAMARINDA": [-0.5022, 117.1536],
  "BALIKPAPAN": [-1.2379, 116.8529], "NUSANTARA": [-0.9730, 116.7088],
  "TARAKAN": [3.3274, 117.5785], "TANJUNG SELOR": [2.8375, 117.3653],
  "MANADO": [1.4748, 124.8421], "PALU": [-0.8917, 119.8707],
  "MAKASSAR": [-5.1477, 119.4327], "KENDARI": [-3.9985, 122.5129],
  "GORONTALO": [0.5435, 123.0568], "MAMUJU": [-2.6748, 118.8885],
  "AMBON": [-3.6954, 128.1814], "TERNATE": [0.7893, 127.3776],
  "MANOKWARI": [-0.8615, 134.0620], "SORONG": [-0.8762, 131.2558],
  "JAYAPURA": [-2.5916, 140.6690], "MERAUKE": [-8.4932, 140.4018],
  "TIMIKA": [-4.5468, 136.8837], "NABIRE": [-3.3667, 135.5000],
  "ACEH": [4.6951, 96.7494], "SUMATERA UTARA": [2.1154, 99.5451], "SUMATERA BARAT": [-0.7399, 100.8000],
  "RIAU": [0.2933, 101.7068], "KEPULAUAN RIAU": [3.9457, 108.1429],
  "SUMATERA SELATAN": [-3.3194, 103.9144], "BANGKA BELITUNG": [-2.7411, 106.4406],
  "LAMPUNG": [-4.5586, 105.4068], "JAKARTA": [-6.2088, 106.8456],
  "JAWA BARAT": [-6.9175, 107.6191], "JAWA TENGAH": [-7.1510, 110.1403],
  "JAWA TIMUR": [-7.5361, 112.2384], "BANTEN": [-6.4058, 106.0640], "BALI": [-8.4095, 115.1889],
  "NUSA TENGGARA BARAT": [-8.6529, 117.3616], "NUSA TENGGARA TIMUR": [-8.6574, 121.0794],
  "KALIMANTAN BARAT": [-0.2787, 111.4753], "KALIMANTAN TENGAH": [-1.6815, 113.3824],
  "KALIMANTAN SELATAN": [-3.0926, 115.2838], "KALIMANTAN TIMUR": [0.5387, 116.4194],
  "KALIMANTAN UTARA": [3.0731, 116.0414], "SULAWESI UTARA": [0.6247, 123.9750],
  "SULAWESI TENGAH": [-1.4300, 121.4456], "SULAWESI SELATAN": [-3.6688, 119.9741],
  "SULAWESI TENGGARA": [-4.1449, 122.1746], "SULAWESI BARAT": [-2.8441, 119.2321],
  "MALUKU": [-3.2385, 130.1453], "MALUKU UTARA": [1.5709, 127.8087],
  "PAPUA BARAT": [-1.3361, 133.1747], "PAPUA": [-4.2699, 138.0804]
};

const map = L.map("map").setView([-2.5, 118.0], 4);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap"
}).addTo(map);
let markerLayer = L.layerGroup().addTo(map);

function deteksiKoordinat(teksLokasi) {
  const upper = (teksLokasi || "").toUpperCase();
  for (const [key, coords] of Object.entries(KOORDINAT_LOOKUP)) {
    if (upper.includes(key)) return { wilayah: key, coords };
  }
  return { wilayah: "PUSAT / NON-SPESIFIK", coords: [-6.1754, 106.8272] };
}

function estimasiBulan1M(gajiBulanan, savingRate = 0.45, annualReturn = 0.06, pakaiCpns80 = true, pakaiThr = true, pakaiKgb = true) {
  let saldo = 0;
  let bulan = 0;
  for (let thn = 1; thn <= 25; thn++) {
    const kgb = pakaiKgb ? Math.pow(1.03, thn - 1) : 1;
    const cpns = (thn === 1 && pakaiCpns80) ? 0.8 : 1;
    const thp = gajiBulanan * kgb * cpns;
    for (let b = 1; b <= 12; b++) {
      bulan++;
      const mult = (pakaiThr && (b === 4 || b === 6)) ? 2 : 1;
      saldo = saldo * (1 + annualReturn / 12) + (thp * mult * savingRate);
      if (saldo >= 1000000000) return bulan;
    }
  }
  return null;
}

function enrichItem(item, index) {
  const uid = item.id || `${item.jabatan}_${item.instansi}_${item.lokasi}_${index}`;
  const syaratText = (item.persyaratan || []).join(" ").toLowerCase();
  const hasToefl = /\b(toefl|ielts|toeic|bahasa inggris)\b/i.test(syaratText);
  const hasSertifikat = /\b(sertifikat|keahlian|kompetensi)\b/i.test(syaratText);

  const jurusanList = (item.pendidikan || "")
    .split(/[/;,]/)
    .map(s => s.trim())
    .filter(Boolean);
  const jumlahJurusan = Math.max(1, jurusanList.length);
  const gajiMid = Math.round(((item.gaji_min || 0) + (item.gaji_max || 0)) / 2) || item.gaji_max || 5000000;
  const bulan1M = estimasiBulan1M(gajiMid);

  return {
    ...item,
    uid,
    hasToefl,
    hasSertifikat,
    jumlahJurusan,
    syaratText,
    gajiMid,
    bulan1M
  };
}

// --- MULTI-SELECT DROPDOWN INSTANSI ---
function buildInstansiDropdown(data) {
  const counts = {};
  data.forEach(d => {
    const inst = d.instansi || "Lainnya";
    counts[inst] = (counts[inst] || 0) + (d.kebutuhan || 1);
  });
  allInstansiStats = Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  renderInstansiCheckboxes("");
}

function renderInstansiCheckboxes(keyword) {
  const kw = keyword.toLowerCase();
  const container = document.getElementById("instansiCheckboxList");
  const filteredInst = allInstansiStats.filter(([name]) => name.toLowerCase().includes(kw));

  if (!filteredInst.length) {
    container.innerHTML = `<p class="p-3 text-center text-slate-400">Instansi tidak ditemukan.</p>`;
    return;
  }

  container.innerHTML = filteredInst.map(([name, kuota]) => {
    const checked = selectedInstansi.has(name) ? "checked" : "";
    const escapedName = name.replace(/"/g, "&quot;");
    return `
      <label class="flex items-center justify-between gap-2 p-2 hover:bg-blue-50 cursor-pointer">
        <span class="flex items-center gap-2 min-w-0">
          <input type="checkbox" value="${escapedName}" ${checked} onchange="toggleInstansiItem(this)" class="rounded text-blue-600 shrink-0" />
          <span class="truncate text-slate-700" title="${escapedName}">${name}</span>
        </span>
        <span class="text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0">${kuota}</span>
      </label>
    `;
  }).join("");
}

function toggleInstansiDropdown() {
  document.getElementById("instansiDropdownMenu").classList.toggle("hidden");
}

function filterInstansiList() {
  const kw = document.getElementById("searchInstansiInput").value;
  renderInstansiCheckboxes(kw);
}

function toggleInstansiItem(checkbox) {
  const val = checkbox.value;
  if (checkbox.checked) selectedInstansi.add(val);
  else selectedInstansi.delete(val);
  updateInstansiLabel();
  render(true);
}

function resetInstansi() {
  selectedInstansi.clear();
  document.getElementById("searchInstansiInput").value = "";
  renderInstansiCheckboxes("");
  updateInstansiLabel();
  render(true);
}

function updateInstansiLabel() {
  const lbl = document.getElementById("lblInstansiSelected");
  const btn = document.getElementById("btnInstansiDropdown");
  if (selectedInstansi.size === 0) {
    lbl.innerText = "Semua Instansi";
    btn.classList.remove("border-blue-500", "bg-blue-50/40");
  } else if (selectedInstansi.size === 1) {
    lbl.innerText = [...selectedInstansi][0];
    btn.classList.add("border-blue-500", "bg-blue-50/40");
  } else {
    lbl.innerText = `${selectedInstansi.size} Instansi Dipilih`;
    btn.classList.add("border-blue-500", "bg-blue-50/40");
  }
}

document.addEventListener("click", (e) => {
  const wrapper = document.getElementById("instansiDropdownWrapper");
  if (wrapper && !wrapper.contains(e.target)) {
    document.getElementById("instansiDropdownMenu").classList.add("hidden");
  }
});

// --- FAVORIT & COMPARE ---
function toggleFavorite(event, uid) {
  event.stopPropagation();
  if (favorites.has(uid)) favorites.delete(uid);
  else favorites.add(uid);
  localStorage.setItem("sscasn_geo_favs", JSON.stringify([...favorites]));
  document.getElementById("favCount").innerText = favorites.size;
  render(false);
}

function toggleCompare(event, uid) {
  event.stopPropagation();
  const idx = compareList.indexOf(uid);
  if (idx > -1) {
    compareList.splice(idx, 1);
  } else {
    if (compareList.length >= 3) {
      alert("Maksimal 3 formasi yang bisa dibandingkan sekaligus.");
      return;
    }
    compareList.push(uid);
  }
  document.getElementById("compareCount").innerText = compareList.length;
  render(false);
}

function clearCompare() {
  compareList = [];
  document.getElementById("compareCount").innerText = "0";
  render(false);
  openCompareModal();
}

function openCompareModal() {
  const modal = document.getElementById("compareModal");
  const content = document.getElementById("compareContent");
  modal.classList.remove("hidden");

  const items = compareList.map(uid => allData.find(d => d.uid === uid)).filter(Boolean);
  if (!items.length) {
    content.innerHTML = `<p class="text-sm text-slate-500 text-center py-8">Belum ada formasi dipilih. Klik tombol <b>+ Banding</b> pada maksimal 3 kartu formasi terlebih dahulu.</p>`;
    return;
  }

  const maxGajiTop = Math.max(...items.map(i => i.gaji_max || 0));
  const minBulan1M = Math.min(...items.map(i => i.bulan1M || 999));

  const formatBln = (b) => b ? `${Math.floor(b / 12)} Thn ${b % 12} Bln` : "> 25 Thn";

  content.innerHTML = `
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="border-b bg-slate-50">
          <th class="p-3 text-slate-500 w-44">Parameter Analisis</th>
          ${items.map(item => `
            <th class="p-3 align-top">
              <div class="font-bold text-slate-900 text-sm">${item.jabatan}</div>
              <div class="text-blue-700 font-medium mt-0.5">${item.instansi}</div>
            </th>
          `).join("")}
        </tr>
      </thead>
      <tbody class="divide-y">
        <tr>
          <td class="p-3 font-semibold text-slate-600">Kuota Kebutuhan</td>
          ${items.map(i => `<td class="p-3 font-bold text-emerald-700">${i.kebutuhan} Formasi</td>`).join("")}
        </tr>
        <tr>
          <td class="p-3 font-semibold text-slate-600">Estimasi Gaji Min – Max</td>
          ${items.map(i => `
            <td class="p-3 font-bold ${i.gaji_max === maxGajiTop ? 'bg-emerald-50 text-emerald-800' : 'text-slate-800'}">
              ${formatRupiah(i.gaji_min)} – ${formatRupiah(i.gaji_max)}
            </td>
          `).join("")}
        </tr>
        <tr>
          <td class="p-3 font-semibold text-slate-600">🎯 Estimasi 1 M Pertama</td>
          ${items.map(i => `
            <td class="p-3 font-bold ${i.bulan1M === minBulan1M ? 'bg-indigo-50 text-indigo-800' : 'text-slate-800'}">
              ${formatBln(i.bulan1M)} <span class="block text-[10px] font-normal text-slate-500">(THP Avg: ${formatRupiah(i.gajiMid)})</span>
            </td>
          `).join("")}
        </tr>
        <tr>
          <td class="p-3 font-semibold text-slate-600">Tingkat Persaingan Jurusan</td>
          ${items.map(i => `
            <td class="p-3">
              ${i.jumlahJurusan === 1
                ? '<span class="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-bold">Geografi Murni (1 Jurusan)</span>'
                : `<span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded">Gabungan ${i.jumlahJurusan} Jurusan</span>`}
            </td>
          `).join("")}
        </tr>
        <tr>
          <td class="p-3 font-semibold text-slate-600">Syarat Bahasa Inggris</td>
          ${items.map(i => `
            <td class="p-3">
              ${i.hasToefl
                ? '<span class="bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-semibold">Wajib TOEFL/IELTS</span>'
                : '<span class="bg-teal-100 text-teal-700 px-2 py-0.5 rounded font-semibold">Bebas TOEFL</span>'}
            </td>
          `).join("")}
        </tr>
        <tr>
          <td class="p-3 font-semibold text-slate-600">Unit / Lokasi Penempatan</td>
          ${items.map(i => `<td class="p-3 text-slate-600">${i.lokasi}</td>`).join("")}
        </tr>
        <tr>
          <td class="p-3 font-semibold text-slate-600">Kualifikasi Pendidikan</td>
          ${items.map(i => `<td class="p-3 text-slate-600">${i.pendidikan || "-"}</td>`).join("")}
        </tr>
      </tbody>
    </table>
  `;
}

function closeCompareModal() {
  document.getElementById("compareModal").classList.add("hidden");
}

function toggleFavMode() {
  onlyFav = !onlyFav;
  const btn = document.getElementById("btnFavFilter");
  if (onlyFav) {
    btn.classList.add("bg-amber-500", "text-white", "border-amber-600");
    btn.classList.remove("bg-amber-50", "text-amber-700");
  } else {
    btn.classList.remove("bg-amber-500", "text-white", "border-amber-600");
    btn.classList.add("bg-amber-50", "text-amber-700");
  }
  render(true);
}

function render(resetLimit = true) {
  if (resetLimit) visibleLimit = 50;

  const kw = document.getElementById("fKeyword").value.toLowerCase();
  const wil = document.getElementById("fWilayah").value.toLowerCase();
  const jenis = document.getElementById("fJenis").value.toUpperCase();
  const minKeb = parseInt(document.getElementById("fKebutuhan").value) || 1;
  const minGaji = (parseFloat(document.getElementById("fGaji").value) || 0) * 1000000;
  const noToefl = document.getElementById("fNoToefl").checked;
  const geoMurni = document.getElementById("fGeoMurni").checked;
  const syaratKw = document.getElementById("fSyarat").value.toLowerCase();
  const sortBy = document.getElementById("fSort").value;

  let filtered = allData.filter(d => {
    if (onlyFav && !favorites.has(d.uid)) return false;
    if (selectedInstansi.size > 0 && !selectedInstansi.has(d.instansi)) return false;
    const matchKw = (d.jabatan || "").toLowerCase().includes(kw) || (d.instansi || "").toLowerCase().includes(kw);
    const matchWil = (d.lokasi || "").toLowerCase().includes(wil);
    const matchJenis = !jenis || (d.jenis || "").toUpperCase().includes(jenis);
    const matchKeb = (d.kebutuhan || 1) >= minKeb;
    const matchGaji = (d.gaji_max || 0) >= minGaji;
    const matchToefl = !noToefl || !d.hasToefl;
    const matchGeo = !geoMurni || d.jumlahJurusan === 1;
    const matchSyarat = !syaratKw || d.syaratText.includes(syaratKw);
    return matchKw && matchWil && matchJenis && matchKeb && matchGaji && matchToefl && matchGeo && matchSyarat;
  });

  if (sortBy === "kebutuhan_desc") filtered.sort((a, b) => b.kebutuhan - a.kebutuhan);
  if (sortBy === "gaji_desc") filtered.sort((a, b) => b.gaji_max - a.gaji_max);
  if (sortBy === "gaji_asc") filtered.sort((a, b) => a.gaji_max - b.gaji_max);
  if (sortBy === "jurusan_asc") filtered.sort((a, b) => a.jumlahJurusan - b.jumlahJurusan);

  const totalKebutuhan = filtered.reduce((sum, item) => sum + (item.kebutuhan || 1), 0);
  document.getElementById("statsBadge").innerText =
    `${filtered.length} formasi (${totalKebutuhan} kebutuhan)`;

  const sliceData = filtered.slice(0, visibleLimit);
  const container = document.getElementById("listContainer");
  container.innerHTML = sliceData.map((item, idx) => {
    const isFav = favorites.has(item.uid);
    const isCmp = compareList.includes(item.uid);
    const safeUid = item.uid.replace(/'/g, "\\'");

    const badgeJurusan = item.jumlahJurusan === 1
      ? `<span class="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-semibold">Geografi Murni</span>`
      : `<span class="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">Gabungan ${item.jumlahJurusan} Jurusan</span>`;

    const badgeSyarat = item.hasToefl
      ? `<span class="bg-rose-50 text-rose-700 px-2 py-0.5 rounded font-medium">Wajib TOEFL/Inggris</span>`
      : `<span class="bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-medium">Bebas TOEFL</span>`;

    return `
      <div onclick="showDetail(${idx})" class="bg-white p-4 rounded-xl shadow-sm border hover:border-blue-500 cursor-pointer transition relative">
        <div class="flex justify-between items-start gap-2">
          <div class="pr-2">
            <h3 class="font-bold text-slate-900 text-sm">${item.jabatan}</h3>
            <p class="text-xs font-medium text-blue-700">${item.instansi}</p>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">
              ${item.kebutuhan} Formasi
            </span>
            <button onclick="toggleCompare(event, '${safeUid}')" title="Bandingkan Head-to-Head"
              class="px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${isCmp ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 text-slate-600 hover:bg-indigo-50'}">
              ${isCmp ? '✓ Banding' : '+ Banding'}
            </button>
            <button onclick="toggleFavorite(event, '${safeUid}')" title="Simpan Formasi"
              class="px-2 py-0.5 rounded-lg border text-xs font-bold ${isFav ? 'bg-amber-400 text-white border-amber-500' : 'bg-slate-50 text-slate-400 hover:text-amber-500'}">
              ★
            </button>
          </div>
        </div>
        <p class="text-xs text-slate-500 mt-2 line-clamp-2">${item.lokasi}</p>
        <div class="flex flex-wrap gap-1.5 mt-2.5 text-[11px]">
          <span class="bg-slate-100 px-2 py-0.5 rounded font-medium">${item.jenis}</span>
          ${badgeJurusan}
          ${badgeSyarat}
        </div>
        <div class="flex justify-between items-center mt-2.5 pt-2 border-t text-xs">
          <span class="text-slate-400">Estimasi Penghasilan</span>
          <span class="font-bold text-slate-800">${formatRupiah(item.gaji_min)} – ${formatRupiah(item.gaji_max)}</span>
        </div>
      </div>
    `;
  }).join("");

  const btnMore = document.getElementById("btnLoadMore");
  if (filtered.length > visibleLimit) {
    btnMore.classList.remove("hidden");
    btnMore.innerText = `Tampilkan Lebih Banyak (${sliceData.length} dari ${filtered.length})`;
  } else {
    btnMore.classList.add("hidden");
  }

  window.currentFiltered = filtered;
  if (resetLimit) {
    updateMap(filtered);
    updateCharts(filtered);
  }
}

function loadMore() {
  visibleLimit += 50;
  render(false);
}

function updateMap(data) {
  markerLayer.clearLayers();
  const agregat = {};

  data.forEach(item => {
    const { wilayah, coords } = deteksiKoordinat(item.lokasi);
    if (!agregat[wilayah]) agregat[wilayah] = { coords, formasi: 0, kebutuhan: 0 };
    agregat[wilayah].formasi += 1;
    agregat[wilayah].kebutuhan += (item.kebutuhan || 1);
  });

  Object.entries(agregat).forEach(([wilayah, info]) => {
    const marker = L.circleMarker(info.coords, {
      radius: Math.min(7 + Math.sqrt(info.kebutuhan) * 2.8, 26),
      fillColor: "#2563eb", color: "#1d4ed8", weight: 2, fillOpacity: 0.72
    }).addTo(markerLayer);

    marker.bindPopup(`
      <b>${wilayah}</b><br/>
      Jumlah Formasi: ${info.formasi}<br/>
      Total Kebutuhan: ${info.kebutuhan} orang
    `);

    marker.on("click", () => {
      if (wilayah !== "PUSAT / NON-SPESIFIK") {
        document.getElementById("fWilayah").value = wilayah;
        render(true);
      }
    });
  });
}

function updateCharts(data) {
  const instMap = {};
  data.forEach(d => {
    const k = d.instansi || "Lainnya";
    instMap[k] = (instMap[k] || 0) + (d.kebutuhan || 1);
  });
  const topInst = Object.entries(instMap).sort((a, b) => b[1] - a[1]).slice(0, 10);

  if (chartInstansiInstance) chartInstansiInstance.destroy();
  chartInstansiInstance = new Chart(document.getElementById("chartInstansi"), {
    type: "bar",
    data: {
      labels: topInst.map(x => x[0].length > 26 ? x[0].slice(0, 26) + "..." : x[0]),
      datasets: [{ label: "Total Kebutuhan", data: topInst.map(x => x[1]), backgroundColor: "#2563eb" }]
    },
    options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  });

  const topGaji = [...data].sort((a, b) => b.gaji_max - a.gaji_max).slice(0, 10);
  if (chartGajiInstance) chartGajiInstance.destroy();
  chartGajiInstance = new Chart(document.getElementById("chartGaji"), {
    type: "bar",
    data: {
      labels: topGaji.map(x => (x.jabatan + " - " + x.instansi).slice(0, 26) + "..."),
      datasets: [{ label: "Gaji Max (Juta Rp)", data: topGaji.map(x => +(x.gaji_max / 1e6).toFixed(2)), backgroundColor: "#10b981" }]
    },
    options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  });
}

function switchRightTab(tab) {
  const isMap = tab === "map";
  document.getElementById("mapView").classList.toggle("hidden", !isMap);
  document.getElementById("chartView").classList.toggle("hidden", isMap);
  document.getElementById("btnResetMap").classList.toggle("hidden", !isMap);

  document.getElementById("tabMap").className = isMap
    ? "px-3 py-1 rounded-md bg-white text-blue-700 shadow-sm"
    : "px-3 py-1 rounded-md text-slate-600 hover:text-slate-900";
  document.getElementById("tabChart").className = !isMap
    ? "px-3 py-1 rounded-md bg-white text-blue-700 shadow-sm"
    : "px-3 py-1 rounded-md text-slate-600 hover:text-slate-900";

  if (isMap) setTimeout(() => map.invalidateSize(), 100);
}

function showDetail(idx) {
  const item = window.currentFiltered[idx];
  const syaratHtml = (item.persyaratan && item.persyaratan.length > 0)
    ? `<ul class="list-disc pl-5 space-y-1 text-xs text-slate-700 mt-1">${item.persyaratan.map(s => `<li>${s}</li>`).join("")}</ul>`
    : `<p class="text-xs text-slate-400 mt-1">Tidak ada rincian dokumen khusus.</p>`;

  const defaultGaji = item.gajiMid;

  document.getElementById("detailPanel").innerHTML = `
    <div class="flex justify-between items-start border-b pb-3">
      <div>
        <h2 class="text-lg font-bold text-slate-900">${item.jabatan}</h2>
        <p class="text-sm text-blue-700 font-medium">${item.instansi}</p>
      </div>
      <span class="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shrink-0">
        Kebutuhan: ${item.kebutuhan} Orang
      </span>
    </div>

    <div class="flex gap-2 mt-3 border-b pb-2 text-xs font-semibold">
      <button id="subTabInfo" onclick="switchDetailTab('info')" class="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700">
        Rincian & Persyaratan
      </button>
      <button id="subTabSim" onclick="switchDetailTab('sim')" class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">
        💰 Simulasi 1 M Pertama & Karier
      </button>
    </div>

    <div id="detailInfoView">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 my-3 text-sm">
        <div class="bg-slate-50 p-3 rounded-lg border">
          <span class="text-xs text-slate-500 block">Estimasi Gaji</span>
          <span class="font-bold text-slate-800">${formatRupiah(item.gaji_min)} – ${formatRupiah(item.gaji_max)}</span>
        </div>
        <div class="bg-slate-50 p-3 rounded-lg border">
          <span class="text-xs text-slate-500 block">Jenis & Persaingan</span>
          <span class="font-bold text-slate-800">${item.jenis} (${item.jumlahJurusan} Jurusan)</span>
        </div>
        <div class="bg-slate-50 p-3 rounded-lg border">
          <span class="text-xs text-slate-500 block">Rentang Usia</span>
          <span class="font-bold text-slate-800">${item.usia_min || 18} – ${item.usia_max || 35} Tahun</span>
        </div>
      </div>
      <div class="space-y-3 text-sm">
        <div>
          <span class="text-xs font-semibold text-slate-500 uppercase">Kualifikasi Pendidikan</span>
          <p class="mt-1 text-slate-700 bg-slate-50 p-2.5 rounded-lg border text-xs">${item.pendidikan || "-"}</p>
        </div>
        <div>
          <span class="text-xs font-semibold text-slate-500 uppercase">Lokasi Penempatan</span>
          <p class="mt-1 text-slate-700 bg-slate-50 p-2.5 rounded-lg border text-xs">${item.lokasi}</p>
        </div>
        ${item.jobdesc ? `
        <div>
          <span class="text-xs font-semibold text-slate-500 uppercase">Uraian Tugas</span>
          <p class="mt-1 text-slate-700 bg-slate-50 p-2.5 rounded-lg border text-xs">${item.jobdesc}</p>
        </div>` : ""}
        <div>
          <span class="text-xs font-semibold text-slate-500 uppercase">Persyaratan Dokumen</span>
          <div class="mt-1 bg-slate-50 p-3 rounded-lg border">${syaratHtml}</div>
        </div>
      </div>
    </div>

    <div id="detailSimView" class="hidden mt-3 space-y-3">
      <div class="bg-gradient-to-r from-blue-50 to-indigo-50 p-3.5 rounded-xl border border-blue-100">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="font-semibold text-slate-600 block mb-1">
              Asumsi THP Bulanan: <span id="lblGajiSim" class="text-blue-700 font-bold">${formatRupiah(defaultGaji)}</span>
            </label>
            <input id="simGaji" type="range" min="${item.gaji_min || 2500000}" max="${Math.max(item.gaji_max || 15000000, (item.gaji_min || 2500000) + 1000000)}" step="100000" value="${defaultGaji}" oninput="hitungSimulasi()" class="w-full" />
            <div class="flex justify-between text-[10px] text-slate-400">
              <span>Min: ${formatRupiah(item.gaji_min)}</span>
              <span>Max: ${formatRupiah(item.gaji_max)}</span>
            </div>
          </div>

          <div>
            <label class="font-semibold text-slate-600 block mb-1">
              Porsi Tabungan / Investasi: <span id="lblSavingRate" class="text-emerald-700 font-bold">45%</span>
            </label>
            <input id="simRate" type="range" min="10" max="80" step="5" value="45" oninput="hitungSimulasi()" class="w-full" />
            <div class="flex justify-between text-[10px] text-slate-400">
              <span>10% (Santai)</span>
              <span>45% (Moderat)</span>
              <span>80% (Frugal)</span>
            </div>
          </div>

          <div>
            <label class="font-semibold text-slate-600 block mb-1">
              Return Investasi / Tahun: <span id="lblReturn" class="text-indigo-700 font-bold">6%</span> (SBN/Reksadana)
            </label>
            <input id="simReturn" type="range" min="0" max="12" step="1" value="6" oninput="hitungSimulasi()" class="w-full" />
          </div>

          <div>
            <label class="font-semibold text-slate-600 block mb-1">
              Usia Masuk CPNS: <span id="lblUsia" class="text-slate-800 font-bold">25</span> Tahun
            </label>
            <input id="simUsia" type="range" min="21" max="35" step="1" value="25" oninput="hitungSimulasi()" class="w-full" />
          </div>
        </div>

        <div class="flex flex-wrap gap-4 mt-2.5 pt-2 border-t border-blue-100 text-[11px] text-slate-600">
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input id="simCpns80" type="checkbox" checked onchange="hitungSimulasi()" class="rounded text-blue-600" />
            Tahun ke-1 CPNS 80%
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input id="simThr" type="checkbox" checked onchange="hitungSimulasi()" class="rounded text-blue-600" />
            Termasuk THR & Gaji ke-13 (14x/thn)
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input id="simKgb" type="checkbox" checked onchange="hitungSimulasi()" class="rounded text-blue-600" />
            Kenaikan Berkala 3%/thn
          </label>
        </div>
      </div>

      <div id="simResultBox" class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs"></div>
      <div id="simMilestoneTable" class="overflow-x-auto"></div>
    </div>
  `;

  hitungSimulasi();
}

function switchDetailTab(tab) {
  const isInfo = tab === "info";
  document.getElementById("detailInfoView").classList.toggle("hidden", !isInfo);
  document.getElementById("detailSimView").classList.toggle("hidden", isInfo);

  document.getElementById("subTabInfo").className = isInfo
    ? "px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700"
    : "px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100";
  document.getElementById("subTabSim").className = !isInfo
    ? "px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700"
    : "px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100";
}

function hitungSimulasi() {
  const gajiAwal = Number(document.getElementById("simGaji").value);
  const savingRate = Number(document.getElementById("simRate").value) / 100;
  const annualReturn = Number(document.getElementById("simReturn").value) / 100;
  const usiaAwal = Number(document.getElementById("simUsia").value);
  const pakaiCpns80 = document.getElementById("simCpns80").checked;
  const pakaiThr = document.getElementById("simThr").checked;
  const pakaiKgb = document.getElementById("simKgb").checked;

  document.getElementById("lblGajiSim").innerText = formatRupiah(gajiAwal);
  document.getElementById("lblSavingRate").innerText = Math.round(savingRate * 100) + "%";
  document.getElementById("lblReturn").innerText = Math.round(annualReturn * 100) + "%";
  document.getElementById("lblUsia").innerText = usiaAwal;

  let saldoTabungan = 0;
  let totalGrossKumulatif = 0;
  let bulanKe = 0;
  let bulanCapai1M = null;
  let bulanGross1M = null;
  const milestones = [];

  for (let tahun = 1; tahun <= 25; tahun++) {
    const faktorKgb = pakaiKgb ? Math.pow(1.03, tahun - 1) : 1;
    const faktorCpns = (tahun === 1 && pakaiCpns80) ? 0.8 : 1;
    const thpBulanan = gajiAwal * faktorKgb * faktorCpns;

    for (let b = 1; b <= 12; b++) {
      bulanKe++;
      const pengaliBulan = (pakaiThr && (b === 4 || b === 6)) ? 2 : 1;
      const pemasukanBulanIni = thpBulanan * pengaliBulan;

      totalGrossKumulatif += pemasukanBulanIni;
      saldoTabungan = saldoTabungan * (1 + annualReturn / 12) + (pemasukanBulanIni * savingRate);

      if (!bulanGross1M && totalGrossKumulatif >= 1000000000) bulanGross1M = bulanKe;
      if (!bulanCapai1M && saldoTabungan >= 1000000000) bulanCapai1M = bulanKe;
    }

    if ([1, 3, 5, 10, 15].includes(tahun)) {
      milestones.push({
        tahun,
        usia: usiaAwal + tahun,
        thp: Math.round(thpBulanan),
        tabungan: Math.round(saldoTabungan)
      });
    }
  }

  const formatDurasi = (totalBulan) => {
    if (!totalBulan) return "> 25 Tahun";
    const thn = Math.floor(totalBulan / 12);
    const bln = totalBulan % 12;
    return `${thn} Thn ${bln} Bln (Usia ${(usiaAwal + totalBulan / 12).toFixed(1)})`;
  };

  document.getElementById("simResultBox").innerHTML = `
    <div class="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
      <span class="text-[11px] text-emerald-700 font-semibold block">🎯 Net Worth 1 Miliar Pertama</span>
      <span class="text-sm font-extrabold text-emerald-900 mt-0.5 block">${formatDurasi(bulanCapai1M)}</span>
      <span class="text-[10px] text-emerald-600">Tabungan/bln: ${formatRupiah(Math.round(gajiAwal * savingRate))}</span>
    </div>
    <div class="bg-blue-50 border border-blue-200 p-3 rounded-xl">
      <span class="text-[11px] text-blue-700 font-semibold block">💵 Total Gaji Kotor 1 Miliar</span>
      <span class="text-sm font-extrabold text-blue-900 mt-0.5 block">${formatDurasi(bulanGross1M)}</span>
      <span class="text-[10px] text-blue-600">Akumulasi bruto sebelum pengeluaran</span>
    </div>
    <div class="bg-indigo-50 border border-indigo-200 p-3 rounded-xl">
      <span class="text-[11px] text-indigo-700 font-semibold block">📈 Proyeksi Aset Tahun ke-10</span>
      <span class="text-sm font-extrabold text-indigo-900 mt-0.5 block">${formatRupiah(milestones.find(m => m.tahun === 10)?.tabungan || 0)}</span>
      <span class="text-[10px] text-indigo-600">Pada usia ${usiaAwal + 10} tahun</span>
    </div>
  `;

  document.getElementById("simMilestoneTable").innerHTML = `
    <table class="w-full text-left border-collapse text-xs mt-1">
      <thead>
        <tr class="bg-slate-100 text-slate-600 border-b">
          <th class="py-1.5 px-2">Masa Kerja</th>
          <th class="py-1.5 px-2">Usia</th>
          <th class="py-1.5 px-2">Estimasi THP/Bln</th>
          <th class="py-1.5 px-2 text-right">Akumulasi Tabungan/Aset</th>
        </tr>
      </thead>
      <tbody class="divide-y">
        ${milestones.map(m => `
          <tr class="${m.tabungan >= 1000000000 ? 'bg-emerald-50/50 font-semibold' : ''}">
            <td class="py-1.5 px-2">Tahun ke-${m.tahun}</td>
            <td class="py-1.5 px-2">${m.usia} thn</td>
            <td class="py-1.5 px-2">${formatRupiah(m.thp)}</td>
            <td class="py-1.5 px-2 text-right text-slate-800">${formatRupiah(m.tabungan)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function exportCSV() {
  const rows = window.currentFiltered || [];
  if (!rows.length) return alert("Tidak ada data untuk diexport.");

  const headers = ["Jabatan", "Instansi", "Lokasi", "Jenis Formasi", "Kebutuhan", "Gaji Min", "Gaji Max", "Estimasi 1M (Bulan)", "Jumlah Jurusan", "Wajib TOEFL", "Kualifikasi Pendidikan"];
  const csvContent = [
    headers.join(","),
    ...rows.map(r => [
      `"${(r.jabatan || "").replace(/"/g, '""')}"`,
      `"${(r.instansi || "").replace(/"/g, '""')}"`,
      `"${(r.lokasi || "").replace(/"/g, '""')}"`,
      `"${r.jenis || ""}"`,
      r.kebutuhan || 1,
      r.gaji_min || 0,
      r.gaji_max || 0,
      r.bulan1M || ">300",
      r.jumlahJurusan,
      r.hasToefl ? "Ya" : "Tidak",
      `"${(r.pendidikan || "").replace(/"/g, '""')}"`
    ].join(","))
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = onlyFav ? "formasi_cpns_geografi_favorit.csv" : "formasi_cpns_geografi_filtered.csv";
  a.click();
}

function resetWilayah() {
  document.getElementById("fWilayah").value = "";
  render(true);
}

["fKeyword", "fWilayah", "fJenis", "fKebutuhan", "fGaji", "fSort", "fSyarat"].forEach(id => {
  document.getElementById(id).addEventListener("input", () => render(true));
});
["fNoToefl", "fGeoMurni"].forEach(id => {
  document.getElementById(id).addEventListener("change", () => render(true));
});

fetch("data_formasi.json")
  .then(res => res.json())
  .then(data => {
    allData = data.map(enrichItem);
    buildInstansiDropdown(allData);
    document.getElementById("favCount").innerText = favorites.size;
    render(true);
  })
  .catch(() => {
    document.getElementById("statsBadge").innerText = "Gagal memuat data_formasi.json";
  });

fetch("https://api.github.com/repos/masdhantoGIS/cpns-2026-formasi-geografi/commits?path=data_formasi.json&page=1&per_page=1")
  .then(res => res.json())
  .then(commits => {
    const badge = document.getElementById("lastUpdateBadge");
    if (Array.isArray(commits) && commits[0]?.commit?.committer?.date) {
      const tgl = new Date(commits[0].commit.committer.date);
      const formatID = tgl.toLocaleDateString("id-ID", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta"
      });
      badge.innerText = `🕒 Update: ${formatID} WIB`;
    } else {
      badge.innerText = "🕒 Data Tersinkron";
    }
  })
  .catch(() => {
    const badge = document.getElementById("lastUpdateBadge");
    if (badge) badge.innerText = "🕒 Data Tersinkron";
  });
