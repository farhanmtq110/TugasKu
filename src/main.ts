import "./style.css";

// ===== Tipe data (TypeScript) =====
// Type alias + union type
type Status = "Belum Selesai" | "Selesai";
type FilterStatus = "Semua" | Status;

// Interface
interface Tugas {
  id: number;
  judul: string;
  matkul: string;
  deadline: string; // format YYYY-MM-DD
  status: Status;
}

// Primitive types
const KUNCI_STORAGE: string = "daftar-tugas-kuliah";
const namaApp: string = import.meta.env.VITE_APP_NAME;
const versiApp: string = import.meta.env.VITE_APP_VERSION;

// Generics sederhana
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

// ===== State =====
let daftar: Tugas[] = muatData<Tugas[]>(KUNCI_STORAGE, []); // Array
let filterAktif: FilterStatus = "Semua";
let idSedangDiedit: number | null = null;

// ===== Elemen DOM (type assertion) =====
const form = document.querySelector("#form-tugas") as HTMLFormElement;
const inputJudul = document.querySelector("#judul") as HTMLInputElement;
const inputMatkul = document.querySelector("#matkul") as HTMLInputElement;
const inputDeadline = document.querySelector("#deadline") as HTMLInputElement;
const pesanError = document.querySelector("#pesan-error") as HTMLParagraphElement;
const tombolSimpan = document.querySelector("#tombol-simpan") as HTMLButtonElement;
const tombolBatal = document.querySelector("#tombol-batal") as HTMLButtonElement;
const judulForm = document.querySelector("#judul-form") as HTMLHeadingElement;
const selectFilter = document.querySelector("#filter") as HTMLSelectElement;
const elemenDaftar = document.querySelector("#daftar-tugas") as HTMLUListElement;
const elemenKosong = document.querySelector("#kosong") as HTMLParagraphElement;

// ===== Fungsi bantu =====
function simpan(): void {
  localStorage.setItem(KUNCI_STORAGE, JSON.stringify(daftar));
}

function escapeHtml(teks: string): string {
  return teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hariIni(): string {
  return new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD (waktu lokal)
}

function formatTanggal(tanggal: string): string {
  return new Date(tanggal + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function tampilkanError(pesan: string): void {
  pesanError.textContent = pesan;
  pesanError.hidden = pesan === "";
}

function resetForm(): void {
  form.reset();
  idSedangDiedit = null;
  judulForm.textContent = "Tambah Tugas";
  tombolSimpan.textContent = "Tambah";
  tombolBatal.hidden = true;
  tampilkanError("");
}

// ===== Render daftar (F1, F5, penanda lewat deadline) =====
function render(): void {
  const tampil: Tugas[] = daftar.filter(
    (t) => filterAktif === "Semua" || t.status === filterAktif
  );

  elemenKosong.hidden = tampil.length > 0;

  elemenDaftar.innerHTML = tampil
    .map((t) => {
      const selesai = t.status === "Selesai";
      const terlambat = !selesai && t.deadline < hariIni();
      return `
        <li class="item ${selesai ? "selesai" : ""}">
          <div class="info">
            <strong>${escapeHtml(t.judul)}</strong>
            <span>${escapeHtml(t.matkul)}</span>
            <span class="deadline ${terlambat ? "terlambat" : ""}">
              Deadline: ${formatTanggal(t.deadline)}${terlambat ? " (lewat deadline)" : ""}
            </span>
            <span class="badge">${t.status}</span>
          </div>
          <div class="aksi">
            <button data-aksi="status" data-id="${t.id}">
              ${selesai ? "Tandai Belum" : "Tandai Selesai"}
            </button>
            <button data-aksi="edit" data-id="${t.id}" class="sekunder">Edit</button>
            <button data-aksi="hapus" data-id="${t.id}" class="bahaya">Hapus</button>
          </div>
        </li>`;
    })
    .join("");
}

// ===== Tambah & edit tugas (F2, F3) =====
form.addEventListener("submit", (e: Event) => {
  e.preventDefault();

  const judul = inputJudul.value.trim();
  const matkul = inputMatkul.value.trim();
  const deadline = inputDeadline.value;

  if (!judul || !matkul || !deadline) {
    tampilkanError("Judul, mata kuliah, dan deadline wajib diisi.");
    return;
  }

  if (idSedangDiedit !== null) {
    const tugas = cariById(daftar, idSedangDiedit);
    if (tugas) {
      tugas.judul = judul;
      tugas.matkul = matkul;
      tugas.deadline = deadline;
    }
  } else {
    const idBaru: number = daftar.length ? Math.max(...daftar.map((t) => t.id)) + 1 : 1;
    daftar.push({ id: idBaru, judul, matkul, deadline, status: "Belum Selesai" });
  }

  simpan();
  resetForm();
  render();
});

tombolBatal.addEventListener("click", resetForm);

// ===== Aksi pada daftar: status, edit, hapus (F3, F4, F5) =====
elemenDaftar.addEventListener("click", (e: Event) => {
  const tombol = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
  if (!tombol) return;

  const aksi = tombol.dataset.aksi;
  const tugas = cariById(daftar, Number(tombol.dataset.id));
  if (!tugas) return;

  if (aksi === "status") {
    tugas.status = tugas.status === "Selesai" ? "Belum Selesai" : "Selesai";
    simpan();
    render();
  } else if (aksi === "edit") {
    idSedangDiedit = tugas.id;
    inputJudul.value = tugas.judul;
    inputMatkul.value = tugas.matkul;
    inputDeadline.value = tugas.deadline;
    judulForm.textContent = "Edit Tugas";
    tombolSimpan.textContent = "Simpan";
    tombolBatal.hidden = false;
    tampilkanError("");
    form.scrollIntoView({ behavior: "smooth" });
  } else if (aksi === "hapus") {
    if (confirm(`Hapus tugas "${tugas.judul}"?`)) {
      daftar = daftar.filter((t) => t.id !== tugas.id);
      if (idSedangDiedit === tugas.id) resetForm();
      simpan();
      render();
    }
  }
});

// ===== Filter (opsional) =====
selectFilter.addEventListener("change", () => {
  filterAktif = selectFilter.value as FilterStatus;
  render();
});

// ===== Inisialisasi =====
document.title = namaApp;
(document.querySelector("#nama-app") as HTMLElement).textContent = namaApp;
(document.querySelector("#versi-app") as HTMLElement).textContent = `v${versiApp}`;
render();