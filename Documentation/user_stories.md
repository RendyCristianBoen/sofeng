EPIC: NFC Top-up Experience
User Story 1: Top-up dengan NFC
As a Nasabah
I want to melakukan top-up e-money via NFC
So that saya bisa mengisi saldo kapan saja tanpa mencari ATM/EDC

Acceptance Criteria:
✅ AC1: Dapat memilih nominal Rp20.000 - Rp1.000.000 dalam kelipatan Rp10.000

✅ AC2: Sistem validasi nominal sesuai rules (min, max, kelipatan)

✅ AC3: Bayar langsung dari saldo rekening utama

✅ AC4: NFC session timeout 60 detik setelah konfirmasi

✅ AC5: Tap NFC card untuk update saldo e-money

✅ AC6: Konfirmasi real-time berhasil/gagal

✅ AC7: Cashback otomatis jika promo berlaku

✅ AC8: Loyalty points bertambah (1 point per Rp10.000)

Scenario Test: Happy Path
text
GIVEN user sudah login dan punya saldo cukup
WHEN user pilih nominal Rp100.000
AND konfirmasi top-up  
AND tap NFC card dalam 60 detik
THEN saldo e-money bertambah Rp100.000
AND saldo rekening berkurang Rp100.000
AND dapat loyalty points 10 points
AND status transaksi "completed"
User Story 2: Handle NFC Failure & Retry
As a Nasabah
I want to mendapatkan refund otomatis jika NFC gagal
So that saldo rekening saya tidak berkurang ketika top-up tidak berhasil

Acceptance Criteria:
✅ AC1: Sistem detect kegagalan update chip NFC (timeout/error)

✅ AC2: Automatic rollback debit rekening

✅ AC3: Notifikasi "Top-up gagal - dana telah dikembalikan"

✅ AC4: Opsi "Coba Lagi" tersedia

✅ AC5: Audit trail mencatat attempt gagal + rollback

✅ AC6: Maximum 3 retry attempts dalam 5 menit

✅ AC7: Session NFC baru dibuat setiap retry

Scenario Test: NFC Failure
text
GIVEN user sudah konfirmasi top-up Rp50.000
WHEN NFC tap gagal (timeout 60 detik)
THEN sistem rollback debit rekening
AND tampil notifikasi "Gagal - dana dikembalikan"
AND button "Coba Lagi" tersedia
AND audit trail mencatat status "rolled_back"
User Story 3: Lihat Riwayat Transaksi
As a Nasabah
I want to melihat riwayat transaksi top-up
So that saya bisa melacak pengeluaran dan cashback yang didapat

Acceptance Criteria:
✅ AC1: Tampilkan 10 transaksi terakhir

✅ AC2: Tampilkan detail: tanggal, nominal, status, cashback

✅ AC3: Filter by periode (hari ini, minggu ini, bulan ini)

✅ AC4: Tampilkan NFC reference number untuk transaksi sukses

✅ AC5: Highlight transaksi gagal dengan status "rolled back"

✅ AC6: Total cashback received di periode tertentu

User Story 4: Terapkan Promo Cashback
As a Nasabah
I want to mendapatkan cashback otomatis saat top-up
So that saya bisa menghemat pengeluaran top-up

Acceptance Criteria:
✅ AC1: Sistem apply promo yang berlaku otomatis

✅ AC2: Tampilkan preview cashback sebelum konfirmasi

✅ AC3: Validasi promo requirements (min amount, hari berlaku)

✅ AC4: Cashback calculation sesuai rules promo

✅ AC5: Cashback cap sesuai maximum yang ditentukan

✅ AC6: New user bonus Rp10.000 untuk first NFC top-up

✅ AC7: Promo usage tracking per user

User Story 5: Redeem Loyalty Points
As a Nasabah
I want to menukar points loyalty menjadi bonus saldo
So that saya bisa mendapatkan benefit tambahan dari penggunaan rutin

Acceptance Criteria:
✅ AC1: Minimum redeem 100 points

✅ AC2: Conversion rate: 100 points = Rp5.000 bonus

✅ AC3: Tampilkan available points secara real-time

✅ AC4: Preview bonus amount sebelum redeem

✅ AC5: Bonus langsung ditambahkan ke saldo

✅ AC6: Points berkurang setelah redeem sukses

✅ AC7: History redeem points tersimpan

PRIORITAS USER STORIES
HIGH PRIORITY (Must Have)
User Story 1 - Core NFC top-up functionality

User Story 2 - Error handling & rollback mechanism

MEDIUM PRIORITY (Should Have)
User Story 3 - Transaction history & audit

User Story 4 - Promo system

LOW PRIORITY (Could Have)
User Story 5 - Loyalty points redemption

 TECHNICAL CONSIDERATIONS
NFC Communication:
60 detik session timeout

Retry mechanism dengan circuit breaker

Audit trail untuk setiap attempt

Compensating transaction untuk rollback

Security & Compliance:
Validasi amount rules (min/max/kelipatan)

Anti-duplicate transaction

Real-time balance check

Comprehensive logging