import json
import urllib.request

URL_API = "https://api-rekrutmen.bkn.go.id/portal/api/spf"
OUTPUT_FILE = "data_formasi.json"

def update():
    print("Menarik data terbaru dari server SSCASN BKN...")
    req = urllib.request.Request(
        URL_API,
        headers={
            "User-Agent": "Mozilla/5.0",
            "Accept": "application/json",
            "Origin": "https://sscasn.bkn.go.id",
            "Referer": "https://sscasn.bkn.go.id/"
        }
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw_json = json.loads(resp.read().decode("utf-8"))

    semua = raw_json.get("data", raw_json) if isinstance(raw_json, dict) else raw_json

    terfilter = {}
    for raw in semua:
        pend = str(raw.get("nama_pendidikan", "")).upper()
        pengadaan = str(raw.get("jenis_pengadaan", "")).upper()
        if "S-1 GEOGRAFI" in pend and pengadaan == "CPNS":
            uid = raw.get("id") or f"{raw.get('nama_jabatan')}|{raw.get('instansi')}|{raw.get('lokasi_formasi')}|{raw.get('jenis_formasi')}|{raw.get('jumlah')}"
            terfilter[uid] = {
                "id": raw.get("id", ""),
                "jabatan": raw.get("nama_jabatan", "-"),
                "instansi": raw.get("instansi", "-"),
                "lokasi": raw.get("lokasi_formasi", "-"),
                "jenis": raw.get("jenis_formasi", "UMUM"),
                "pengadaan": pengadaan,
                "event": raw.get("nama_event", ""),
                "kebutuhan": int(raw.get("jumlah") or 1),
                "gaji_min": int(raw.get("penghasilan_min") or 0),
                "gaji_max": int(raw.get("penghasilan_max") or 0),
                "pendidikan": raw.get("nama_pendidikan", ""),
                "usia_min": raw.get("usia_min"),
                "usia_max": raw.get("usia_max"),
                "jobdesc": raw.get("jobdesc", ""),
                "persyaratan": [p.get("nama") for p in (raw.get("persyaratan") or []) if isinstance(p, dict)]
            }

    hasil = list(terfilter.values())
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(hasil, f, ensure_ascii=False, indent=2)

    print(f"SELESAI! {len(hasil)} formasi CPNS S-1 Geografi terbaru tersimpan ke {OUTPUT_FILE}")

if __name__ == "__main__":
    update()