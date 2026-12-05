import json
import urllib.parse
import urllib.request

BASE_URL = "https://api-rekrutmen.bkn.go.id"
EVENT_URL = f"{BASE_URL}/portal/api/event"
SPF_URL = f"{BASE_URL}/portal/api/spf"
OUTPUT_FILE = "data_formasi.json"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Accept": "application/json",
    "Origin": "https://sscasn.bkn.go.id",
    "Referer": "https://sscasn.bkn.go.id/",
}


def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def update():
    print("1. Mengambil daftar event aktif dari BKN...")
    ev_resp = fetch_json(EVENT_URL)
    events = [
        e for e in (ev_resp.get("data") or [])
        if e.get("event_id") and e.get("nama_event")
    ]
    print(f"   Ditemukan {len(events)} event: {[e['nama_event'] for e in events]}")

    terfilter = {}
    for ev in events:
        ev_id = str(ev["event_id"])
        url = f"{SPF_URL}/{urllib.parse.quote(ev_id)}"
        print(f"2. Menarik data formasi untuk event: {ev['nama_event']} ({ev_id})...")
        spf_resp = fetch_json(url)
        rows = spf_resp.get("data") or []
        print(f"   Total record pada event ini: {len(rows)}")

        for raw in rows:
            pend = str(raw.get("nama_pendidikan", "")).upper()
            pengadaan = str(raw.get("jenis_pengadaan", "")).upper()
            if "S-1 GEOGRAFI" in pend and pengadaan == "CPNS":
                uid = raw.get("id") or (
                    f"{raw.get('nama_jabatan')}|{raw.get('instansi')}|"
                    f"{raw.get('lokasi_formasi')}|{raw.get('jenis_formasi')}|{raw.get('jumlah')}"
                )
                terfilter[uid] = {
                    "id": raw.get("id", ""),
                    "jabatan": raw.get("nama_jabatan", "-"),
                    "instansi": raw.get("instansi", "-"),
                    "lokasi": raw.get("lokasi_formasi", "-"),
                    "jenis": raw.get("jenis_formasi", "UMUM"),
                    "pengadaan": pengadaan,
                    "event": raw.get("nama_event", ev.get("nama_event", "")),
                    "kebutuhan": int(raw.get("jumlah") or 1),
                    "gaji_min": int(raw.get("penghasilan_min") or 0),
                    "gaji_max": int(raw.get("penghasilan_max") or 0),
                    "pendidikan": raw.get("nama_pendidikan", ""),
                    "usia_min": raw.get("usia_min"),
                    "usia_max": raw.get("usia_max"),
                    "jobdesc": raw.get("jobdesc", ""),
                    "persyaratan": [
                        p.get("nama")
                        for p in (raw.get("persyaratan") or [])
                        if isinstance(p, dict) and p.get("nama")
                    ],
                }

    hasil = list(terfilter.values())
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(hasil, f, ensure_ascii=False, separators=(",", ":"))

    print(f"SELESAI! {len(hasil)} formasi CPNS S-1 Geografi unik tersimpan ke {OUTPUT_FILE}")


if __name__ == "__main__":
    update()
