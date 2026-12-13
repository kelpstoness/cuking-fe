# kerja dev

## branch

| branch                      | isi                                                              |
| --------------------------- | ---------------------------------------------------------------- |
| `main`                      | rilis stabil, hanya menerima merge dari `dev` lewat pull request |
| `dev`                       | pengerjaan harian                                                |
| `feat/*`, `fix/*`, `docs/*` | cabang pendek per pekerjaan, pull request ke `dev`               |

alur:

```bash
git switch dev && git pull
git switch -c feat/nama-pekerjaan
# kerjakan, commit kecil dan jelas
git push -u origin feat/nama-pekerjaan
gh pr create --base dev --head feat/nama-pekerjaan
```

setelah `dev` stabil, buka pull request `dev` ke `main`.

## gaya commit

bahasa inggris sederhana, satu baris, jelas dan ringkas. boleh lucu, jangan sampai artinya hilang.

contoh yang dipakai di repo ini:

- `chore: set up the litter box`
- `feat: paint the walls`
- `feat: teach the app the data`
- `feat: build the house the humans see`
- `feat: give the humans a control room`
- `docs: write the manual before someone asks`

## env

| variabel                | isi                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `VITE_API_MODE`         | `mock` atau `live`                                                                                  |
| `VITE_API_URL`          | basis URL API, contoh `http://localhost:5000/api/v1`. Build produksi memakai `/api/v1` kalau kosong |
| `VITE_SITE_URL`         | alamat publik situs, contoh `https://bilikkucing.com`. Dipakai canonical, OG, dan sitemap           |
| `VITE_GOOGLE_CLIENT_ID` | client id Google OAuth, boleh publik                                                                |

`env` berisi kredensial server (rahasia) tidak masuk repo. file `.env.local` dan `.env.server` sudah ada di `.gitignore`.

## konvensi kode

- path alias `@/` menuju `src/`.
- tipe domain mengikuti nama kolom SQL (snake_case) supaya pemetaan ke BE langsung.
- setiap halaman yang menampilkan data wajib punya state memuat, kosong, dan gagal.
- teks antarmuka bahasa indonesia, tanpa em dash.
- komponen tidak boleh mengarang angka atau ulasan.
