Penjelasan Use Case Diagram
Aktor Utama:
Nasabah - Pengguna aplikasi mobile banking

Sistem Mobile Banking - Sistem utama yang mengkoordinasi proses

NFC Issuer Gateway - Sistem external untuk update chip NFC

Core Banking System - Sistem internal bank untuk proses debit

Use Cases Utama:
1. Authentication & Access
Login/Register - Akses awal ke sistem

2. Top-up Process Flow
Pilih Nominal Top-up → Validasi Nominal (Rp20.000-1.000.000, kelipatan Rp10.000)

Bayar dari Rekening → Validasi Saldo Rekening

Tap NFC Card → Update Chip NFC

3. Error Handling & Recovery
Retry NFC (extends Tap NFC Card) - Handle kegagalan komunikasi NFC

4. Additional Features
Lihat Riwayat Transaksi - Audit trail

Kelola Promo & Cashback - Sistem insentif

Redeem Loyalty Points - Program loyalitas

Relationships:
Includes: Use case wajib (Validasi termasuk dalam proses utama)

Extends: Use case opsional (Retry hanya jika NFC gagal)

Actor Communication: Interaksi dengan sistem external

Proses Bisnis NFC Top-up:
Inisiasi: Nasabah pilih nominal & konfirmasi

Validasi: Sistem validasi nominal & saldo

Debit: Core banking system proses debit rekening

NFC Update: Issuer gateway update chip e-money

Konfirmasi: Sistem beri konfirmasi sukses/gagal

Rollback: Jika NFC gagal, sistem rollback debit

Requirement Mapping:
✅ Pilih nominal (Rp20.000 - Rp1.000.000, kelipatan Rp10.000)

✅ Bayar dari rekening

✅ Update saldo via NFC (60 detik timeout)

✅ Lihat riwayat transaksi

✅ Handle NFC failure + retry mechanism

