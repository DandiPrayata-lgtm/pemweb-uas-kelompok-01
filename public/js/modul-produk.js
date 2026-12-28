// public/js/modul-produk.js
// Milestone 2 UAS — Modul Produk: Fetch API (async/await), 5 UI state, zero-reload.
// Tetap mempertahankan kualitas Milestone 1: modal kustom (classList), event delegation (closest),
// validasi regex real-time, dan anti-XSS (textContent).

document.addEventListener('DOMContentLoaded', () => {
    const API = '/api/products';
    const $ = (id) => document.getElementById(id);

    // ---------- Elemen ----------
    const tbody = $('tbodyProduk');
    const tableWrap = $('tableWrap');
    const rowTemplate = $('rowTemplate');
    const searchInput = $('searchProduk');
    const counter = $('counterProduk');

    const stateLoading = $('stateLoading');
    const stateEmpty = $('stateEmpty');
    const stateError = $('stateError');
    const emptyText = $('emptyText');
    const errorText = $('errorText');
    const btnRetry = $('btnRetry');

    const formModal = $('formModal');
    const formModalTitle = $('formModalTitle');
    const form = $('formProduk');
    const btnSimpan = $('btnSimpan');
    const btnTambah = $('btnTambah');
    const btnBatalForm = $('btnBatalForm');

    const confirmModal = $('confirmModal');
    const modalText = $('modalText');
    const btnBatal = $('btnBatal');
    const btnKonfirmasi = $('btnKonfirmasi');

    const toastContainer = $('toastContainer');

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message; // anti-XSS
        toastContainer.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    async function request(url, options = {}) {
        const res = await fetch(url, options);
        const hasil = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
        return hasil;
    }

    function pesanGalat(err) {
        if (err instanceof TypeError) {
            return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
        }
        return err.message || 'Terjadi kesalahan yang tidak diketahui.';
    }

    function setState(state) {
        tableWrap.hidden = !(state === 'success');
        stateLoading.hidden = state !== 'loading';
        stateEmpty.hidden = state !== 'empty';
        stateError.hidden = state !== 'error';
        tbody.setAttribute('aria-busy', String(state === 'loading'));
    }

    const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    function renderTabel(data) {
        const fragment = document.createDocumentFragment();

        data.forEach((p, index) => {
            const tr = rowTemplate.content.firstElementChild.cloneNode(true);
            tr.dataset.id = p.id_produk;
            tr.dataset.nama = p.nama_produk;

            tr.querySelector('[data-f="no"]').textContent = index + 1;
            tr.querySelector('[data-f="nama"]').textContent = p.nama_produk;
            tr.querySelector('[data-f="harga"]').textContent = rupiah(p.harga);

            const kat = tr.querySelector('[data-f="kategori"]');
            kat.textContent = p.kategori;
            kat.classList.add('badge-' + String(p.kategori).toLowerCase());

            const stok = tr.querySelector('[data-f="stok"]');
            stok.textContent = p.stok;
            if (Number(p.stok) <= 5) stok.classList.add('stok-rendah');

            fragment.appendChild(tr);
        });

        tbody.replaceChildren(fragment);
    }

    let requestTerakhir = 0; // cegah respons lama menimpa respons baru

    async function muatDaftar() {
        const idRequest = ++requestTerakhir;
        const q = searchInput.value.trim();

        setState('loading');
        counter.textContent = '';

        try {
            const hasil = await request(`${API}?q=${encodeURIComponent(q)}`);
            if (idRequest !== requestTerakhir) return;

            const data = hasil.data || [];
            counter.textContent = `Menampilkan ${hasil.total ?? data.length} produk`;

            if (data.length === 0) {
                tbody.replaceChildren();
                emptyText.textContent = q
                    ? `Tidak ada produk yang cocok dengan "${q}".`
                    : 'Belum ada data produk. Klik "+ Tambah Produk" untuk menambahkan.';
                setState('empty');
            } else {
                renderTabel(data);
                setState('success');
            }
        } catch (err) {
            if (idRequest !== requestTerakhir) return;
            tbody.replaceChildren();
            errorText.textContent = pesanGalat(err);
            setState('error');
        }
    }

    btnRetry.addEventListener('click', muatDaftar);

    let timerDebounce;
    searchInput.addEventListener('input', () => {
        clearTimeout(timerDebounce);
        timerDebounce = setTimeout(muatDaftar, 300);
    });

    const rules = {
        nama_produk: {
            regex: /^[A-Za-z0-9\s\-+().,&]{3,60}$/,
            msg: 'Nama 3-60 karakter (huruf, angka, spasi, dan - + ( ) . , &)'
        },
        kategori: {
            regex: /^(Makanan|Minuman|Cemilan)$/,
            msg: 'Pilih kategori yang tersedia'
        },
        harga: {
            regex: /^[1-9]\d{2,8}$/,
            msg: 'Harga harus angka bulat, minimal 100 (tanpa titik/koma)'
        },
        stok: {
            regex: /^\d{1,5}$/,
            msg: 'Stok harus angka bulat 0-99999'
        }
    };

    const fields = Object.keys(rules).map((id) => $(id));

    function validateField(input) {
        const rule = rules[input.id];
        const ok = rule.regex.test(input.value.trim());
        input.classList.toggle('input-valid', ok);
        input.classList.toggle('input-invalid', !ok);
        const errEl = input.parentElement.querySelector('.error-msg');
        if (errEl) errEl.textContent = ok ? '' : rule.msg; // anti-XSS
        return ok;
    }

    fields.forEach((input) => {
        input.addEventListener('input', () => validateField(input));
        input.addEventListener('change', () => validateField(input));
    });

    function resetValidasi() {
        fields.forEach((input) => {
            input.classList.remove('input-valid', 'input-invalid');
            const errEl = input.parentElement.querySelector('.error-msg');
            if (errEl) errEl.textContent = '';
        });
    }

    let idEdit = null;

    function bukaForm(mode, data) {
        idEdit = mode === 'edit' ? data.id_produk : null;
        formModalTitle.textContent = mode === 'edit' ? 'Edit Produk' : 'Tambah Produk';
        btnSimpan.textContent = mode === 'edit' ? 'Perbarui Produk' : 'Simpan Produk';

        form.reset();
        resetValidasi();

        if (mode === 'edit') {
            $('nama_produk').value = data.nama_produk;
            $('kategori').value = data.kategori;
            $('harga').value = parseInt(data.harga, 10);
            $('stok').value = data.stok;
            fields.forEach(validateField);
        }

        formModal.classList.add('show');
        $('nama_produk').focus();
    }

    function tutupForm() {
        formModal.classList.remove('show');
        idEdit = null;
    }

    btnTambah.addEventListener('click', () => bukaForm('tambah'));
    btnBatalForm.addEventListener('click', tutupForm);
    formModal.addEventListener('click', (e) => { if (e.target === formModal) tutupForm(); });

    async function simpanData(payload, btnSubmit) {
        const labelAwal = btnSubmit.textContent;
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Menyimpan...';

        try {
            const url = idEdit ? `${API}/${idEdit}` : API;
            const hasil = await request(url, {
                method: idEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            showToast(hasil.pesan || 'Data berhasil disimpan!');
            tutupForm();
            await muatDaftar(); 
        } catch (err) {
            showToast(pesanGalat(err), 'error');
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.textContent = labelAwal;
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let semuaValid = true;
        fields.forEach((input) => { if (!validateField(input)) semuaValid = false; });

        if (!semuaValid) {
            showToast('Periksa kembali isian form', 'error');
            return;
        }

        simpanData({
            nama_produk: $('nama_produk').value.trim(),
            kategori: $('kategori').value,
            harga: $('harga').value.trim(),
            stok: $('stok').value.trim()
        }, btnSimpan);
    });

    let idHapus = null;

    function bukaConfirm(id, nama) {
        idHapus = id;
        modalText.textContent = `Yakin ingin menghapus produk "${nama}"? Data yang dihapus tidak dapat dikembalikan.`;
        confirmModal.classList.add('show');
    }

    function tutupConfirm() {
        confirmModal.classList.remove('show');
        idHapus = null;
    }

    btnBatal.addEventListener('click', tutupConfirm);
    confirmModal.addEventListener('click', (e) => { if (e.target === confirmModal) tutupConfirm(); });

    btnKonfirmasi.addEventListener('click', async () => {
        if (!idHapus) return;
        btnKonfirmasi.disabled = true;

        try {
            const hasil = await request(`${API}/${idHapus}`, { method: 'DELETE' });
            tutupConfirm();
            showToast(hasil.pesan || 'Produk berhasil dihapus');
            await muatDaftar();
        } catch (err) {
            tutupConfirm();
            showToast(pesanGalat(err), 'error');
        } finally {
            btnKonfirmasi.disabled = false;
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (confirmModal.classList.contains('show')) tutupConfirm();
        else if (formModal.classList.contains('show')) tutupForm();
    });

    tbody.addEventListener('click', async (e) => {
        const btnEdit = e.target.closest('.btn-edit');
        const btnHapus = e.target.closest('.btn-hapus');

        if (btnHapus) {
            const tr = btnHapus.closest('tr');
            bukaConfirm(tr.dataset.id, tr.dataset.nama);
            return;
        }

        if (btnEdit) {
            const tr = btnEdit.closest('tr');
            btnEdit.disabled = true;
            try {
                const hasil = await request(`${API}/${tr.dataset.id}`); // GET /api/products/:id
                bukaForm('edit', hasil.data);
            } catch (err) {
                showToast(pesanGalat(err), 'error');
            } finally {
                btnEdit.disabled = false;
            }
        }
    });

    setState('idle');
    muatDaftar();
});