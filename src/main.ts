import "./style.css";

type Status = "Belum Selesai" | "Selesai";
type FilterStatus = "Semua" | Status;
type Urutan = "deadline" | "prioritas" | "terbaru" | "judul";
type Prioritas = "Rendah" | "Sedang" | "Tinggi";
type Halaman = "dashboard" | "tugas" | "agenda" | "statistik" | "tentang";

interface Tugas {
  id: number;
  judul: string;
  matkul: string;
  deadline: string;
  status: Status;
  prioritas: Prioritas;
}

type TugasLama = Omit<Tugas, "prioritas"> & { prioritas?: Prioritas };

const KUNCI: string = "daftar-tugas-kuliah";
const KUNCI_NAMA: string = "nama-pengguna-tugasku";
const namaApp: string = import.meta.env.VITE_APP_NAME;
const versiApp: string = import.meta.env.VITE_APP_VERSION;
const bobotPrioritas: Record<Prioritas, number> = { Tinggi: 0, Sedang: 1, Rendah: 2 };

function cariById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

function muatData<T>(kunci: string, awal: T): T {
  try {
    const mentah = localStorage.getItem(kunci);
    return mentah ? (JSON.parse(mentah) as T) : awal;
  } catch {
    return awal;
  }
}

const $ = <T extends HTMLElement>(selector: string): T =>
  document.querySelector(selector) as T;

let daftar: Tugas[] = muatData<TugasLama[]>(KUNCI, []).map((t) => ({
  ...t,
  prioritas: t.prioritas ?? "Sedang",
}));
let namaPengguna: string = localStorage.getItem(KUNCI_NAMA) || "Farhan";
let filterAktif: FilterStatus = "Semua";
let urutan: Urutan = "deadline";
let kataCari: string = "";
let idEdit: number | null = null;
let bulanKal: Date = new Date();
let halamanAktif: Halaman = "dashboard";

const form = $<HTMLFormElement>("#form-tugas");
const inJudul = $<HTMLInputElement>("#judul");
const inMatkul = $<HTMLInputElement>("#matkul");
const inDeadline = $<HTMLInputElement>("#deadline");
const inPrioritas = $<HTMLSelectElement>("#prioritas");
const pesanError = $<HTMLParagraphElement>("#pesan-error");
const tombolSimpan = $<HTMLButtonElement>("#tombol-simpan");
const tombolBatal = $<HTMLButtonElement>("#tombol-batal");
const judulForm = $<HTMLHeadingElement>("#judul-form");
const elDaftar = $<HTMLUListElement>("#daftar-tugas");
const elKosong = $<HTMLParagraphElement>("#kosong");
const menu = $<HTMLElement>("#menu");
const areaUtama = $<HTMLElement>(".tengah");
const inNama = $<HTMLInputElement>("#input-nama");

function simpan(): void {
  localStorage.setItem(KUNCI, JSON.stringify(daftar));
}

function perbaruiProfil(nama: string): void {
  const bersih = nama.trim() || "Mahasiswa";
  $("#sapaan-nama").textContent = `Halo, ${bersih}!`;
  $("#profil-avatar").textContent = bersih.charAt(0).toUpperCase();
  inNama.style.width = `${Math.max(bersih.length + 1, 6)}ch`;
}

function escapeHtml(teks: string): string {
  return teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hariIni(): string {
  return new Date().toLocaleDateString("sv-SE");
}

function tambahHari(tgl: string, n: number): string {
  const d = new Date(tgl + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("sv-SE");
}

function formatTanggal(tgl: string): string {
  return new Date(tgl + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function sisaHari(tgl: string): string {
  const selisih = Math.round(
    (new Date(tgl + "T00:00:00").getTime() - new Date(hariIni() + "T00:00:00").getTime()) / 86400000
  );
  if (selisih < 0) return `Lewat ${-selisih} hari`;
  if (selisih === 0) return "Hari ini";
  return `${selisih} hari lagi`;
}

function tampilkanError(pesan: string): void {
  pesanError.textContent = pesan;
  pesanError.hidden = pesan === "";
}

function resetForm(): void {
  form.reset();
  idEdit = null;
  judulForm.textContent = "Tambah Tugas";
  tombolSimpan.textContent = "Tambah";
  tombolBatal.hidden = true;
  tampilkanError("");
}

function urutDeadline(a: Tugas, b: Tugas): number {
  return a.deadline.localeCompare(b.deadline);
}

function bandingkan(a: Tugas, b: Tugas): number {
  if (urutan === "judul") return a.judul.localeCompare(b.judul);
  if (urutan === "terbaru") return b.id - a.id;
  if (urutan === "prioritas") {
    return bobotPrioritas[a.prioritas] - bobotPrioritas[b.prioritas] || urutDeadline(a, b);
  }
  return urutDeadline(a, b);
}

interface Irisan {
  label: string;
  nilai: number;
  warna: string;
}

function donatHtml(irisan: Irisan[], tengah: string, keterangan: string): string {
  const total = irisan.reduce((jumlah, i) => jumlah + i.nilai, 0);
  let awal = 0;
  const bagian: string[] = [];
  for (const i of irisan) {
    if (i.nilai === 0) continue;
    const akhir = awal + (i.nilai / total) * 100;
    bagian.push(`${i.warna} ${awal}% ${akhir}%`);
    awal = akhir;
  }
  const gradien = total ? `conic-gradient(${bagian.join(", ")})` : "conic-gradient(var(--lavender) 0 100%)";
  const legenda = irisan
    .map((i) => `<li><span class="titik" style="background:${i.warna}"></span>${i.label}<b>${i.nilai}</b></li>`)
    .join("");
  return `
    <div class="donat-wadah">
      <div class="donat" style="background:${gradien}">
        <div class="donat-isi"><strong>${tengah}</strong><small>${keterangan}</small></div>
      </div>
      <ul class="legenda">${legenda}</ul>
    </div>`;
}

function cincinHtml(nama: string, selesai: number, total: number): string {
  const persen = Math.round((selesai / total) * 100);
  return `
    <div class="ring">
      <div class="donat kecil" style="background:conic-gradient(var(--biru) 0 ${persen}%, var(--lavender) ${persen}% 100%)">
        <div class="donat-isi"><strong>${persen}%</strong></div>
      </div>
      <b>${escapeHtml(nama)}</b>
      <small>${selesai}/${total} selesai</small>
    </div>`;
}

function itemHtml(t: Tugas): string {
  const selesai: boolean = t.status === "Selesai";
  const terlambat: boolean = !selesai && t.deadline < hariIni();
  return `
    <li class="item ${selesai ? "selesai" : ""}">
      <div class="info">
        <strong>${escapeHtml(t.judul)}</strong>
        <span>${escapeHtml(t.matkul)}</span>
        <span class="deadline ${terlambat ? "terlambat" : ""}">
          Deadline: ${formatTanggal(t.deadline)}${terlambat ? " (lewat deadline)" : ""}
        </span>
        <div class="lencana">
          <span class="badge">${t.status}</span>
          <span class="prio p-${t.prioritas}">Prioritas ${t.prioritas}</span>
        </div>
      </div>
      <div class="aksi">
        <button data-aksi="status" data-id="${t.id}">${selesai ? "Tandai Belum" : "Tandai Selesai"}</button>
        <button data-aksi="edit" data-id="${t.id}" class="sekunder">Edit</button>
        <button data-aksi="hapus" data-id="${t.id}" class="bahaya">Hapus</button>
      </div>
    </li>`;
}

function pindahHalaman(h: Halaman): void {
  halamanAktif = h;
  document.querySelectorAll<HTMLElement>(".halaman").forEach((el) => {
    el.hidden = el.id !== `hal-${h}`;
  });
  menu.querySelectorAll<HTMLButtonElement>("button").forEach((b) => {
    b.classList.toggle("aktif", b.dataset.halaman === h);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderDaftar(): void {
  const q = kataCari.toLowerCase();
  const tampil: Tugas[] = daftar
    .filter((t) => filterAktif === "Semua" || t.status === filterAktif)
    .filter((t) => (t.judul + " " + t.matkul).toLowerCase().includes(q))
    .sort(bandingkan);
  elKosong.hidden = tampil.length > 0;
  elDaftar.innerHTML = tampil.map((t) => itemHtml(t)).join("");
}

function renderDashboard(): void {
  const dekat = daftar
    .filter((t) => t.status === "Belum Selesai")
    .sort(urutDeadline)
    .slice(0, 3);
  $("#dash-terdekat").innerHTML = dekat.length
    ? dekat.map((t) => itemHtml(t)).join("")
    : `<li class="kosong">Belum ada tugas yang menunggu.</li>`;
}

function renderAgenda(): void {
  const hari = hariIni();
  const batas = tambahHari(hari, 7);
  const belum = daftar.filter((t) => t.status === "Belum Selesai").sort(urutDeadline);
  const kelompok: { judul: string; tugas: Tugas[] }[] = [
    { judul: "Terlambat", tugas: belum.filter((t) => t.deadline < hari) },
    { judul: "Hari ini", tugas: belum.filter((t) => t.deadline === hari) },
    { judul: "7 hari ke depan", tugas: belum.filter((t) => t.deadline > hari && t.deadline <= batas) },
    { judul: "Nanti", tugas: belum.filter((t) => t.deadline > batas) },
  ];
  const html = kelompok
    .filter((k) => k.tugas.length > 0)
    .map(
      (k) => `
      <section class="kartu">
        <h3>${k.judul} <span class="jumlah">${k.tugas.length}</span></h3>
        <ul>${k.tugas.map((t) => itemHtml(t)).join("")}</ul>
      </section>`
    )
    .join("");
  $("#agenda").innerHTML =
    html || `<section class="kartu"><p class="kosong">Tidak ada tugas yang menunggu. Santai dulu!</p></section>`;
}

function renderStatistik(): void {
  const hari = hariIni();
  const total = daftar.length;
  const belum = daftar.filter((t) => t.status === "Belum Selesai");
  const persen = total ? Math.round(((total - belum.length) / total) * 100) : 0;
  $("#st2-terlambat").textContent = String(belum.filter((t) => t.deadline < hari).length);
  $("#st2-hariini").textContent = String(belum.filter((t) => t.deadline === hari).length);
  $("#st2-progres").textContent = `${persen}%`;

  $("#stat-progres").innerHTML = donatHtml(
    [
      { label: "Selesai", nilai: total - belum.length, warna: "var(--biru)" },
      { label: "Belum selesai", nilai: belum.length, warna: "var(--lavender)" },
    ],
    `${persen}%`,
    "selesai"
  );

  const warnaPrioritas: Record<Prioritas, string> = { Tinggi: "#c62828", Sedang: "#f0a500", Rendah: "#9ccc16" };
  const daftarPrioritas: Prioritas[] = ["Tinggi", "Sedang", "Rendah"];
  $("#stat-prioritas").innerHTML = donatHtml(
    daftarPrioritas.map((p) => ({
      label: p,
      nilai: belum.filter((t) => t.prioritas === p).length,
      warna: warnaPrioritas[p],
    })),
    String(belum.length),
    "belum selesai"
  );

  const per: Record<string, { nama: string; total: number; selesai: number }> = {};
  for (const t of daftar) {
    const kunci = t.matkul.trim().toLowerCase();
    if (!per[kunci]) per[kunci] = { nama: t.matkul.trim(), total: 0, selesai: 0 };
    per[kunci].total++;
    if (t.status === "Selesai") per[kunci].selesai++;
  }
  const baris = Object.values(per).sort((a, b) => b.total - a.total);
  $("#stat-matkul").innerHTML = baris.length
    ? `<div class="ring-grid">${baris.map((m) => cincinHtml(m.nama, m.selesai, m.total)).join("")}</div>`
    : `<p class="kosong">Belum ada data.</p>`;
}

function renderRingkasan(): void {
  const total = daftar.length;
  const selesai = daftar.filter((t) => t.status === "Selesai").length;
  const belum = total - selesai;
  const persen = total ? Math.round((selesai / total) * 100) : 0;
  $("#st-total").textContent = String(total);
  $("#st-belum").textContent = String(belum);
  $("#st-selesai").textContent = String(selesai);
  $("#bar").style.width = `${persen}%`;
  $("#ringkas").textContent = total
    ? `${belum} tugas belum selesai, ${persen}% sudah beres.`
    : "Belum ada tugas. Yuk tambah yang pertama!";
}

function renderKalender(): void {
  const thn = bulanKal.getFullYear();
  const bln = bulanKal.getMonth();
  $("#kal-judul").textContent = bulanKal.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const awal = (new Date(thn, bln, 1).getDay() + 6) % 7;
  const jumlah = new Date(thn, bln + 1, 0).getDate();
  const adaDeadline = new Set(daftar.filter((t) => t.status === "Belum Selesai").map((t) => t.deadline));
  let html = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((h) => `<b>${h}</b>`).join("");
  html += "<i></i>".repeat(awal);
  for (let d = 1; d <= jumlah; d++) {
    const tgl = `${thn}-${String(bln + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const kelas = `${tgl === hariIni() ? "hari" : ""} ${adaDeadline.has(tgl) ? "dl" : ""}`;
    html += `<span class="${kelas}">${d}</span>`;
  }
  $("#kal-grid").innerHTML = html;
}

function renderPengingat(): void {
  const dekat = daftar
    .filter((t) => t.status === "Belum Selesai")
    .sort(urutDeadline)
    .slice(0, 4);
  $("#pengingat").innerHTML = dekat.length
    ? dekat
        .map((t) => `<li><b>${escapeHtml(t.judul)}</b><small>${escapeHtml(t.matkul)} · ${sisaHari(t.deadline)}</small></li>`)
        .join("")
    : `<li class="kosong">Tidak ada pengingat.</li>`;
}

function render(): void {
  renderDaftar();
  renderDashboard();
  renderAgenda();
  renderStatistik();
  renderRingkasan();
  renderKalender();
  renderPengingat();
}

inNama.addEventListener("input", () => {
  namaPengguna = inNama.value;
  localStorage.setItem(KUNCI_NAMA, namaPengguna);
  perbaruiProfil(namaPengguna);
});

inNama.addEventListener("blur", () => {
  if (!inNama.value.trim()) {
    namaPengguna = "Farhan";
    inNama.value = namaPengguna;
    localStorage.setItem(KUNCI_NAMA, namaPengguna);
    perbaruiProfil(namaPengguna);
  }
});

$("#btn-edit-nama").addEventListener("click", () => {
  inNama.focus();
  inNama.select();
});

form.addEventListener("submit", (e: Event) => {
  e.preventDefault();
  const judul = inJudul.value.trim();
  const matkul = inMatkul.value.trim();
  const deadline = inDeadline.value;
  const prioritas = inPrioritas.value as Prioritas;
  if (!judul || !matkul || !deadline) {
    tampilkanError("Judul, mata kuliah, dan deadline wajib diisi.");
    return;
  }
  if (idEdit !== null) {
    const tugas = cariById(daftar, idEdit);
    if (tugas) {
      tugas.judul = judul;
      tugas.matkul = matkul;
      tugas.deadline = deadline;
      tugas.prioritas = prioritas;
    }
  } else {
    const idBaru: number = daftar.length ? Math.max(...daftar.map((t) => t.id)) + 1 : 1;
    daftar.push({ id: idBaru, judul, matkul, deadline, status: "Belum Selesai", prioritas });
  }
  simpan();
  resetForm();
  render();
});

tombolBatal.addEventListener("click", resetForm);

areaUtama.addEventListener("click", (e: Event) => {
  const sasaran = e.target as HTMLElement;
  const ke = sasaran.closest("[data-ke]") as HTMLElement | null;
  if (ke) {
    pindahHalaman(ke.dataset.ke as Halaman);
    if (ke.dataset.ke === "tugas") inJudul.focus({ preventScroll: true });
    return;
  }
  const tombol = sasaran.closest("button[data-aksi]") as HTMLButtonElement | null;
  if (!tombol) return;
  const tugas = cariById(daftar, Number(tombol.dataset.id));
  if (!tugas) return;
  if (tombol.dataset.aksi === "status") {
    tugas.status = tugas.status === "Selesai" ? "Belum Selesai" : "Selesai";
    simpan();
    render();
  } else if (tombol.dataset.aksi === "edit") {
    pindahHalaman("tugas");
    idEdit = tugas.id;
    inJudul.value = tugas.judul;
    inMatkul.value = tugas.matkul;
    inDeadline.value = tugas.deadline;
    inPrioritas.value = tugas.prioritas;
    judulForm.textContent = "Edit Tugas";
    tombolSimpan.textContent = "Simpan";
    tombolBatal.hidden = false;
    tampilkanError("");
  } else if (tombol.dataset.aksi === "hapus") {
    if (confirm(`Hapus tugas "${tugas.judul}"?`)) {
      daftar = daftar.filter((t) => t.id !== tugas.id);
      if (idEdit === tugas.id) resetForm();
      simpan();
      render();
    }
  }
});

menu.addEventListener("click", (e: Event) => {
  const b = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
  if (b) pindahHalaman(b.dataset.halaman as Halaman);
});

$("#filter-chip").addEventListener("click", (e: Event) => {
  const b = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
  if (!b) return;
  filterAktif = b.dataset.filter as FilterStatus;
  $("#filter-chip")
    .querySelectorAll<HTMLButtonElement>("button")
    .forEach((x) => x.classList.toggle("aktif", x === b));
  renderDaftar();
});

$<HTMLInputElement>("#cari").addEventListener("input", (e: Event) => {
  kataCari = (e.target as HTMLInputElement).value.trim();
  if (halamanAktif !== "tugas") pindahHalaman("tugas");
  renderDaftar();
});

$<HTMLSelectElement>("#urut").addEventListener("change", (e: Event) => {
  urutan = (e.target as HTMLSelectElement).value as Urutan;
  renderDaftar();
});

$("#kal-prev").addEventListener("click", () => {
  bulanKal = new Date(bulanKal.getFullYear(), bulanKal.getMonth() - 1, 1);
  renderKalender();
});

$("#kal-next").addEventListener("click", () => {
  bulanKal = new Date(bulanKal.getFullYear(), bulanKal.getMonth() + 1, 1);
  renderKalender();
});

$("#btn-ekspor").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(daftar, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tugasku-data.json";
  a.click();
  URL.revokeObjectURL(url);
});

$("#btn-hapus-semua").addEventListener("click", () => {
  if (daftar.length === 0) return;
  if (confirm("Hapus semua tugas? Tindakan ini tidak bisa dibatalkan.")) {
    daftar = [];
    simpan();
    resetForm();
    render();
  }
});

document.title = namaApp;
$("#nama-app").textContent = namaApp;
$("#versi-app").textContent = `v${versiApp}`;
$("#env-info").textContent = `VITE_APP_NAME = ${namaApp}\nVITE_APP_VERSION = ${versiApp}`;
$("#tanggal-hari-ini").textContent = new Date().toLocaleDateString("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

inNama.value = namaPengguna;
perbaruiProfil(namaPengguna);
render();

$("#cover-nama").textContent = namaApp;
$("#cover-versi").textContent = `v${versiApp}`;
$("#tombol-mulai").addEventListener("click", () => {
  $("#halaman-cover").hidden = true;
  $("#halaman-app").hidden = false;
});