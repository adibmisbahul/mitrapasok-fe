# MitraPasok

> AI menyiapkan, Anda memutuskan.

MitraPasok adalah agen AI yang membantu pelaku UMKM mengurus pengadaan barang,
dari perintah bahasa biasa sampai pencatatan jurnal. Aksi penting hanya
dijalankan setelah disetujui manusia.

## Masalah
Mencari pemasok, membandingkan harga, dan mencatat pembelian secara manual
memakan waktu dan rawan salah.

## Fitur
- Memecah instruksi menjadi sub-tugas
- Mencari dan membandingkan pemasok
- Menyesuaikan rencana jika stok tidak cukup
- Mengecek saldo kas sebelum membuat pesanan
- Membuat draf purchase order (PO)
- Meminta persetujuan sebelum PO dikirim
- Menyiapkan draf jurnal setelah barang diterima
- Mencatat riwayat tindakan agen dan keputusan pengguna

## Alur Kerja
Perintah → Cek kas → Cari pemasok → Draf PO → **Persetujuan** → Kirim PO →
Barang diterima → Draf jurnal → **Persetujuan** → Saldo diperbarui

## Teknologi
Python, FastAPI, Streamlit, SQLite, dan LLM dengan tool calling

## Status
Prototipe dalam pengembangan untuk hackathon Tech League,
tema *Agentic Era: Human-AI Collaboration in the Digital Economy*.
Data pemasok yang digunakan adalah data simulasi.