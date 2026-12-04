# Kontrak API Mochi MVP

PRD menentukan endpoint, tetapi belum menentukan skema JSON. Dokumen ini mendefinisikan kontrak yang digunakan aplikasi. Firmware ESP8266 yang sudah ada perlu disesuaikan dengan kontrak ini; firmware robot belum disertakan dalam repository aplikasi.

Base URL: `http://<private-ip>[:port]`. Hanya alamat IPv4 jaringan privat (10/8, 172.16/12, 192.168/16) dan link-local (169.254/16) yang diterima. Hindari path, kredensial, atau query pada alamat. Hotspot default yang umum: `192.168.4.1`; isi alamat sesuai konfigurasi firmware Anda.

Semua payload menggunakan `Content-Type: application/json`. Timeout setiap request 3,5 detik. Perintah sukses memakai HTTP 2xx dengan JSON seperti `{"success":true}` atau body kosong. Penolakan harus memakai HTTP 4xx/5xx, atau `{"success":false,"error":"penjelasan"}`. Respons JSON yang tidak valid ditampilkan sebagai error.

## Status dan pengaturan

`GET /status` wajib mengembalikan ekspresi yang valid:

```json
{ "expression": "happy", "firmware": "1.0.0", "uptime": 3600 }
```

`firmware` dan `uptime` bersifat opsional. Ekspresi: `neutral`, `happy`, `sad`, `angry`, `sleepy`, `surprised`, `blink`.

`GET /settings` wajib mengembalikan seluruh nilai berikut:

```json
{ "brightness": 75, "speed": 3, "mode": "manual", "sleeping": false }
```

Brightness memakai persentase 0–100. Firmware perlu mengonversinya ke rentang OLED jika memakai nilai kontras 0–255. Kecepatan memakai level 1–5. Firmware bertanggung jawab menerapkan dan menyimpan pengaturan perangkat agar tetap tersedia ketika aplikasi tersambung kembali.

## Perintah

| Endpoint POST | Body                     | Perilaku firmware                              |
| ------------- | ------------------------ | ---------------------------------------------- |
| `/expression` | `{"expression":"happy"}` | Terapkan ekspresi dan beralih ke mode manual.  |
| `/brightness` | `{"brightness":75}`      | Terapkan kecerahan 0–100 persen.               |
| `/speed`      | `{"speed":3}`            | Terapkan level kecepatan 1–5.                  |
| `/mode`       | `{"mode":"auto"}`        | Pilih `auto` atau `manual`.                    |
| `/sleep`      | `{"enabled":true}`       | Aktifkan/nonaktifkan sleep OLED.               |
| `/restart`    | `{}`                     | Kirim acknowledgement sebelum restart ESP8266. |

Aplikasi memperbarui kontrol setelah menerima acknowledgement sukses. Aplikasi membaca `/status` dan `/settings` setiap lima detik saat aktif dan tersambung. Setelah koneksi terputus, pembacaan berulang dipakai untuk reconnect. Memutus koneksi secara eksplisit menghentikan reconnect.

Restore default mengirim empat perintah berurutan: brightness 75, speed 3, mode manual, sleep false. Jika salah satu gagal, proses berhenti dan menampilkan error; perubahan yang sudah berhasil dapat tetap diterapkan di perangkat. Setelah semuanya berhasil, nickname dan favorit lokal dikembalikan ke default.

## Preview browser

Jika pengujian dilakukan lewat Expo web, server ESP8266 perlu menangani request preflight `OPTIONS`, mengizinkan origin development Anda, mengizinkan method GET/POST/OPTIONS, dan header `Content-Type`. Browser juga dapat meminta izin jaringan lokal. Aplikasi native tidak memerlukan CORS. Gunakan jaringan lokal tepercaya atau hotspot berpassword sesuai PRD.
