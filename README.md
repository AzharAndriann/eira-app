# Mochi Companion

Aplikasi Expo / React Native untuk robot desktop ESP8266 dengan tampilan lavender, karakter 3D, light/dark mode, dan kontrol Wi-Fi lokal. Nama aplikasi adalah **Mochi Companion**; nama folder repository dapat tetap `eira-app`.

## Menjalankan

Gunakan Node.js 22.13+ dan Bun. Instal dependency lalu jalankan Expo:

```sh
bun install
bun start
```

Tekan `i` untuk iOS, `a` untuk Android, atau `w` untuk preview web. Bisa juga memakai `bun run ios`, `bun run android`, atau `bun run web`. Perangkat native memerlukan Expo Go yang sesuai SDK 58 atau development build. Perubahan konfigurasi jaringan native perlu build ulang.

Aplikasi pertama kali dibuka dalam **demo mode**. Semua kontrol demo bekerja secara lokal dan tidak mengirim request ke robot. Panduan pengenalan ada di **Device → A little help getting connected**.

## Menghubungkan robot

1. Nyalakan ESP8266 dengan firmware yang memenuhi [kontrak API](docs/device-api.md).
2. Sambungkan smartphone ke jaringan yang sama, atau hotspot robot dengan kata sandi.
3. Buka **Device**, isi alamat IP (contoh `192.168.4.1`), lalu tekan **Connect to Mochi**.
4. Status dan pengaturan harus berhasil dibaca sebelum aplikasi menampilkan **Connected**.

Tidak ada backend cloud, akun, atau koneksi internet pada runtime aplikasi. Aplikasi tidak mengganti jaringan Wi-Fi smartphone secara otomatis. Reconnect mencoba membaca ulang perangkat setiap lima detik setelah koneksi yang sudah berhasil terputus; tombol Disconnect menghentikannya.

Preview web cocok untuk demo. Kontrol perangkat asli lewat browser memerlukan dukungan CORS pada firmware dan izin akses jaringan lokal browser. Untuk penggunaan robot sehari-hari gunakan aplikasi native.

## Fitur

- Dashboard karakter dengan quick actions dan ekspresi aktif.
- Tujuh ekspresi, favorit lokal, dan preview OLED dinamis.
- Brightness 0–100%, animation speed 1–5, mode auto/manual, dan sleep.
- IP lokal tersimpan, timeout 3,5 detik, penanganan error, dan reconnect.
- Nama pengguna, nickname Mochi, tema, favorit, dan pengaturan tersimpan dengan AsyncStorage.
- Restore default dan restart dengan konfirmasi.
- Navigasi mobile dan layout adaptif pada layar lebih lebar.

Memilih ekspresi meminta firmware beralih ke mode manual. Status robot tidak disimpan sebagai “connected” setelah aplikasi ditutup. Nickname disimpan di smartphone karena PRD tidak menyediakan endpoint rename perangkat. Aktivitas sesi hanya disimpan selama aplikasi berjalan. Ilustrasi 3D adalah artwork; preview OLED menunjukkan ekspresi yang dipilih secara terpisah.

## Pemeriksaan

```sh
bun run typecheck
bun test
bun run build:web
bunx expo export --platform ios --platform android
```

Tes mencakup validasi IP dan respons firmware, timeout, pengiriman payload, error jaringan, reconnect, persistensi preferensi, serta respons lama yang tidak boleh menimpa perintah baru. Export native memverifikasi bundle JavaScript, bukan kompilasi APK/IPA.

Pada sesi pembuatan ini dependency dipasang dari cache lokal karena akses npm registry dibatasi. Instalasi dependency baru dari jaringan belum diverifikasi. Pengujian robot fisik, latensi jaringan <500 ms, runtime native, dan visual di browser/perangkat masih perlu dilakukan di lingkungan yang menyediakan perangkat tersebut.

## Struktur

```text
app/                 Expo Router: Home, Expressions, Device, Settings, Welcome
src/components/      Komponen visual dan kontrol reusable
src/lib/device.ts    Validasi protokol dan Fetch API dengan timeout
src/store/mochi.ts   Zustand, AsyncStorage, reconnect, dan command lifecycle
src/theme.ts         Palet light/dark
tests/               Tes komunikasi dan state
docs/                Kontrak firmware dan provenance aset
assets/              Artwork karakter lokal
```

Fondasi mengikuti [instalasi Expo Router](https://docs.expo.dev/router/installation/). Konfigurasi Android memakai [expo-build-properties](https://docs.expo.dev/versions/latest/sdk/build-properties/) untuk HTTP lokal; iOS memakai [NSAllowsLocalNetworking](https://developer.apple.com/documentation/bundleresources/information-property-list/nsapptransportsecurity/nsallowslocalnetworking).
