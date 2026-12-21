document.addEventListener('DOMContentLoaded', () => {

    // Toast
    const toastContainer = document.getElementById('toastContainer');

    function showToast(message, type = 'success') {
        if (!toastContainer) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Toast sukses setelah redirect
    const statusMessages = {
        created: 'Produk berhasil ditambahkan',
        updated: 'Produk berhasil diperbarui',
        deleted: 'Produk berhasil dihapus'
    };

    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');

    if (status && statusMessages[status]) {
        showToast(statusMessages[status], 'success');
        history.replaceState(null, '', window.location.pathname);
    }

    // Custom Modal
    const modal = document.getElementById('confirmModal');
    const modalText = document.getElementById('modalText');
    const btnBatal = document.getElementById('btnBatal');
    const btnKonfirmasi = document.getElementById('btnKonfirmasi');
    let formToSubmit = null;

    function openModal(form, nama) {
        formToSubmit = form;
        modalText.textContent = `Yakin ingin menghapus produk "${nama}"? Data yang dihapus tidak dapat dikembalikan.`;
        modal.classList.add('show');
        console.log('openModal dipanggil. form =', form);
            formToSubmit = form;
    }

    function closeModal() {
        modal.classList.remove('show');
        formToSubmit = null;
    }

    if (modal) {

        btnKonfirmasi.addEventListener('click', () => {
            console.log('Hapus diklik. formToSubmit =', formToSubmit);
            if (!formToSubmit) return;
            formToSubmit.submit();
        });

        btnBatal.addEventListener('click', closeModal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('show')) closeModal();
        });
    }

    // Event Delegation
    const tbody = document.getElementById('tbodyProduk');

    if (tbody && modal) {
        tbody.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-hapus');
            if (!btn) return;
            openModal(btn.closest('form'), btn.dataset.nama);
        });
    }

    // Live Search 
    const searchInput = document.getElementById('searchProduk');
    const counter = document.getElementById('counterProduk');
    const noResultRow = document.getElementById('noResultRow');

    if (searchInput && tbody) {
        const rows = [...tbody.querySelectorAll('tr.produk-row')];

        const updateList = () => {
            const q = searchInput.value.toLowerCase().trim();
            let shown = 0;

            rows.forEach((tr) => {
                const match = tr.textContent.toLowerCase().includes(q);
                tr.hidden = !match;
                if (match) shown++;
            });

            if (counter) counter.textContent = `Menampilkan ${shown} dari ${rows.length} produk`;
            if (noResultRow) noResultRow.hidden = !(rows.length > 0 && shown === 0);
        };

        searchInput.addEventListener('input', updateList);
        updateList();
    }

    // Validasi Regex Real-Time
    const form = document.getElementById('formProduk');

    if (form) {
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

        function validateField(input) {
            const rule = rules[input.id];
            if (!rule) return true;

            const ok = rule.regex.test(input.value.trim());
            input.classList.toggle('input-valid', ok);
            input.classList.toggle('input-invalid', !ok);

            const errEl = input.parentElement.querySelector('.error-msg');
            if (errEl) errEl.textContent = ok ? '' : rule.msg; // anti-XSS

            return ok;
        }

        const fields = Object.keys(rules)
            .map((id) => form.querySelector(`#${id}`))
            .filter(Boolean);

        // Validasi saat mengetik / mengubah pilihan
        fields.forEach((input) => {
            input.addEventListener('input', () => validateField(input));
            input.addEventListener('change', () => validateField(input));
        });

        // Validasi saat submit
        form.addEventListener('submit', (e) => {
            let allValid = true;
            fields.forEach((input) => {
                if (!validateField(input)) allValid = false;
            });

            if (!allValid) {
                e.preventDefault();
                showToast('Periksa kembali isian form', 'error');
            }
        });

        // Halaman edit: tandai isian awal yang sudah terisi
        fields.forEach((input) => {
            if (input.value.trim() !== '') validateField(input);
        });
    }
});