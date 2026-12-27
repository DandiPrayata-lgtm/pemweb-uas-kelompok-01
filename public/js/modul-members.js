    (() => {
    const API_URL = '/api/members';

    const formatRupiah = (angka) => 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
    const formatTanggal = (nilai) => {
        if (!nilai) return '-';
        const d = new Date(nilai);
        if (Number.isNaN(d.getTime())) return '-';
        return d.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const showBanner = (el, pesan, tipe = 'success', withLinkHref = '', withLinkText = '', onRetry = null) => {
        if (!el) return;
        el.className = 'mb-4 px-4 py-3 rounded-xl border text-sm flex flex-wrap items-center justify-between gap-3';
        if (tipe === 'success') {
            el.classList.add('bg-green-500/15', 'border-green-500/40', 'text-green-200');
        } else {
            el.classList.add('bg-red-500/15', 'border-red-500/40', 'text-red-200');
        }

        const span = document.createElement('span');
        span.textContent = pesan;
        const children = [span];

        if (withLinkHref && withLinkText) {
            const link = document.createElement('a');
            link.href = withLinkHref;
            link.className = 'underline font-semibold hover:text-white';
            link.textContent = withLinkText;
            children.push(link);
        }

        if (typeof onRetry === 'function') {
            const retryBtn = document.createElement('button');
            retryBtn.type = 'button';
            retryBtn.className = 'px-3 py-1 rounded-lg bg-red-500/30 hover:bg-red-500/50 text-white font-medium transition';
            retryBtn.textContent = 'Coba Lagi';
            retryBtn.addEventListener('click', onRetry);
            children.push(retryBtn);
        }

        el.replaceChildren(...children);
    };

// HALAMAN DAFTAR MEMBER
    const tableBody = document.getElementById('memberTableBody');
    const searchInput = document.getElementById('searchMember');
    const memberCounter = document.getElementById('memberCounter');
    const toastBanner = document.getElementById('toastBanner');

    const deleteModal = document.getElementById('deleteModal');
    const deleteMemberName = document.getElementById('deleteMemberName');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    let pendingDeleteId = null;
    let searchTimer = null;

    const updateCounter = (text) => {
        if (memberCounter) memberCounter.textContent = text;
    };

    const renderStateRow = (pesan, tipe = 'empty', onRetry = null) => {
        if (!tableBody) return;
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'px-6 py-10 text-center text-sm';

        if (tipe === 'loading') {
            td.classList.add('text-blue-300');
            td.textContent = pesan || 'Memuat data member...';
        } else if (tipe === 'error') {
            td.classList.add('text-red-300');
            const wrap = document.createElement('div');
            wrap.className = 'flex flex-col items-center gap-3';

            const msg = document.createElement('p');
            msg.textContent = pesan || 'Gagal memuat data dari server.';
            wrap.appendChild(msg);

            if (typeof onRetry === 'function') {
                const retryBtn = document.createElement('button');
                retryBtn.type = 'button';
                retryBtn.className = 'px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium transition';
                retryBtn.textContent = 'Coba Lagi';
                retryBtn.addEventListener('click', onRetry);
                wrap.appendChild(retryBtn);
            }
            td.appendChild(wrap);
        } else {
            td.classList.add('text-gray-400');
            td.textContent = pesan || 'Tidak ada data member.';
        }

        tr.appendChild(td);
        tableBody.replaceChildren(tr);
    };

    const renderMemberRows = (members, keyword = '') => {
        if (!tableBody) return;

        if (!Array.isArray(members) || members.length === 0) {
            const emptyMsg = keyword
                ? `Member dengan kata kunci "${keyword}" tidak ditemukan.`
                : 'Belum ada data member.';
            renderStateRow(emptyMsg, 'empty');
            updateCounter('Menampilkan 0 member');
            return;
        }

        const fragment = document.createDocumentFragment();

        members.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.className = 'member-row hover:bg-white/10 transition';

            const tdNo = document.createElement('td');
            tdNo.className = 'px-4 py-5 text-center text-gray-400';
            tdNo.textContent = String(index + 1);

            const tdNama = document.createElement('td');
            tdNama.className = 'px-6 py-5 font-semibold';
            tdNama.textContent = item.nama || '-';

            const tdHp = document.createElement('td');
            tdHp.className = 'px-6 py-5 text-gray-300';
            tdHp.textContent = item.no_hp || '-';

            const tdSaldo = document.createElement('td');
            tdSaldo.className = 'px-6 py-5 text-center font-bold text-green-400';
            tdSaldo.textContent = formatRupiah(item.saldo);

            const tdTanggal = document.createElement('td');
            tdTanggal.className = 'px-6 py-5 text-gray-300';
            tdTanggal.textContent = formatTanggal(item.tanggal_daftar);

            const tdAksi = document.createElement('td');
            tdAksi.className = 'px-6 py-5';
            const aksiWrap = document.createElement('div');
            aksiWrap.className = 'flex items-center justify-center gap-2';

            const editLink = document.createElement('a');
            editLink.href = `/members/edit/${encodeURIComponent(item.id_member)}`;
            editLink.className = 'bg-blue-500 hover:bg-blue-400 py-2 px-4 rounded transition';
            editLink.textContent = 'Edit';

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'btn-delete-member bg-red-500 hover:bg-red-400 py-2 px-4 rounded transition';
            deleteBtn.dataset.id = item.id_member;
            deleteBtn.dataset.nama = item.nama || 'member ini';
            deleteBtn.textContent = 'Delete';

            aksiWrap.append(editLink, deleteBtn);
            tdAksi.appendChild(aksiWrap);

            tr.append(tdNo, tdNama, tdHp, tdSaldo, tdTanggal, tdAksi);
            fragment.appendChild(tr);
        });

        tableBody.replaceChildren(fragment);
        updateCounter(`Menampilkan ${members.length} member`);
    };

    const muatDaftarMember = async (keyword = '') => {
        if (!tableBody) return;
        const cleanKeyword = keyword.trim();

        renderStateRow('Memuat data member...', 'loading');
        updateCounter('Memuat...');

        try {
            const url = cleanKeyword
                ? `${API_URL}?q=${encodeURIComponent(cleanKeyword)}`
                : API_URL;

            const res = await fetch(url);
            const hasil = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
            }

            renderMemberRows(hasil.data, cleanKeyword);
        } catch (err) {
            renderStateRow(
                err.message || 'Koneksi terputus. Gagal memuat data member.',
                'error',
                () => muatDaftarMember(cleanKeyword)
            );
            updateCounter('Gagal memuat data');
        }
    };

    const openDeleteModal = (id, memberName) => {
        if (!deleteModal) return;
        pendingDeleteId = id;
        if (deleteMemberName) {
            deleteMemberName.textContent = memberName || 'member ini';
        }
        deleteModal.classList.remove('hidden');
        deleteModal.classList.add('flex');
    };

    const closeDeleteModal = () => {
        if (!deleteModal) return;
        pendingDeleteId = null;
        deleteModal.classList.add('hidden');
        deleteModal.classList.remove('flex');
    };

    if (tableBody) {
        muatDaftarMember();

        tableBody.addEventListener('click', (event) => {
            const deleteBtn = event.target.closest('.btn-delete-member');
            if (!deleteBtn) return;

            openDeleteModal(deleteBtn.dataset.id, deleteBtn.dataset.nama);
        });
    }

    if (searchInput && tableBody) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                muatDaftarMember(searchInput.value);
            }, 300);
        });
    }

    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', async () => {
            if (!pendingDeleteId) return;
            const idToDelete = pendingDeleteId;

            confirmDeleteBtn.disabled = true;
            confirmDeleteBtn.textContent = 'Menghapus...';

            try {
                const res = await fetch(`${API_URL}/${encodeURIComponent(idToDelete)}`, {
                    method: 'DELETE'
                });
                const hasil = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                }

                closeDeleteModal();
                showBanner(toastBanner, hasil.pesan || 'Data member berhasil dihapus.', 'success');
                await muatDaftarMember(searchInput ? searchInput.value : '');
            } catch (err) {
                closeDeleteModal();
                showBanner(
                    toastBanner,
                    err.message || 'Gagal menghapus member.',
                    'error',
                    '',
                    '',
                    () => muatDaftarMember(searchInput ? searchInput.value : '')
                );
            } finally {
                confirmDeleteBtn.disabled = false;
                confirmDeleteBtn.textContent = 'Ya, Hapus';
            }
        });
    }

    if (deleteModal) {
        deleteModal.addEventListener('click', (event) => {
            if (event.target === deleteModal) closeDeleteModal();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && deleteModal && !deleteModal.classList.contains('hidden')) {
            closeDeleteModal();
        }
    });

// HALAMAN FORM TAMBAHgit add app.js models/member.model.js controllers/member.controller.js routes/member.routes.js/EDIT 
    const memberForm = document.getElementById('memberForm');
    if (memberForm) {
        const mode = memberForm.dataset.mode || 'create';
        const memberId = memberForm.dataset.id || '';
        const formAlert = document.getElementById('formAlert');
        const submitBtn = document.getElementById('submitMemberBtn');

        const inputNama = document.getElementById('nama');
        const inputHp = document.getElementById('no_hp');
        const inputSaldo = document.getElementById('saldo');
        const inputTanggal = document.getElementById('tanggal_daftar');

        const errNama = document.getElementById('error-nama');
        const errHp = document.getElementById('error-no_hp');
        const errSaldo = document.getElementById('error-saldo');
        const errTanggal = document.getElementById('error-tanggal_daftar');

        const setFieldError = (el, msg) => {
            if (el) el.textContent = msg;
        };

        const validateForm = () => {
            let valid = true;

            const namaVal = (inputNama?.value || '').trim();
            if (namaVal.length < 2) {
                setFieldError(errNama, 'Nama wajib diisi (minimal 2 karakter).');
                valid = false;
            } else {
                setFieldError(errNama, '');
            }

            const hpVal = (inputHp?.value || '').trim();
            if (!/^[0-9]{10,15}$/.test(hpVal)) {
                setFieldError(errHp, 'No HP wajib berupa 10–15 digit angka.');
                valid = false;
            } else {
                setFieldError(errHp, '');
            }

            const saldoVal = (inputSaldo?.value || '').trim();
            if (saldoVal !== '' && !/^\d+$/.test(saldoVal)) {
                setFieldError(errSaldo, 'Saldo harus berupa angka bulat 0 atau lebih.');
                valid = false;
            } else {
                setFieldError(errSaldo, '');
            }

            const tanggalVal = (inputTanggal?.value || '').trim();
            if (!tanggalVal) {
                setFieldError(errTanggal, 'Tanggal daftar wajib diisi.');
                valid = false;
            } else {
                setFieldError(errTanggal, '');
            }

            return valid;
        };

        [inputNama, inputHp, inputSaldo, inputTanggal].forEach((input) => {
            if (input) input.addEventListener('input', validateForm);
        });

        const simpanMember = async () => {
            const payload = {
                nama: inputNama.value.trim(),
                no_hp: inputHp.value.trim(),
                saldo: inputSaldo.value === '' ? 0 : Number(inputSaldo.value),
                tanggal_daftar: inputTanggal.value.trim()
            };

            const url = mode === 'edit' ? `${API_URL}/${encodeURIComponent(memberId)}` : API_URL;
            const method = mode === 'edit' ? 'PUT' : 'POST';
            const labelAwal = mode === 'edit' ? 'Perbarui data' : 'Simpan Member';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Menyimpan...';
            }

            try {
                const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const hasil = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                }

                showBanner(
                    formAlert,
                    hasil.pesan || 'Data member berhasil disimpan.',
                    'success',
                    '/members',
                    'Lihat Daftar Member'
                );

                if (mode === 'create') {
                    const defaultDate = inputTanggal.value;
                    memberForm.reset();
                    if (inputTanggal) inputTanggal.value = defaultDate;
                }
            } catch (err) {
                showBanner(
                    formAlert,
                    err.message || 'Gagal menyimpan data member.',
                    'error',
                    '',
                    '',
                    () => simpanMember()
                );
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = labelAwal;
                }
            }
        };

        memberForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!validateForm()) return;
            await simpanMember();
        });
    }
})();