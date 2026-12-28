document.addEventListener('DOMContentLoaded', () => {

    const tampilkanToast = (pesan, tipe = 'success') => {
        let toast = document.querySelector('#computer-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'computer-toast';
            toast.style.cssText =
                'position:fixed;bottom:1.5rem;right:1.5rem;z-index:60;padding:0.75rem 1.25rem;border-radius:0.75rem;font-size:0.875rem;color:#fff;box-shadow:0 10px 25px rgba(0,0,0,0.4);transition:opacity 0.25s;';
            document.body.appendChild(toast);
        }
        toast.textContent = pesan; // Anti-XSS
        toast.style.background = tipe === 'error' ? '#dc2626' : '#16a34a';
        toast.style.opacity = '1';
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.style.opacity = '0';
        }, 3000);
    };

    const getStatusBadgeClass = (status) => {
        if (status === 'Tersedia') return 'bg-green-600/30 text-green-300 border border-green-500/30';
        if (status === 'Digunakan') return 'bg-yellow-600/30 text-yellow-300 border border-yellow-500/30';
        return 'bg-red-600/30 text-red-300 border border-red-500/30';
    };

    const tableBody = document.querySelector('#computer-table-body');
    const searchInput = document.querySelector('#search-computer');
    const countEl = document.querySelector('#computer-count');
    const modalHapus = document.querySelector('#modal-hapus-computer');
    const modalPesan = document.querySelector('#modal-hapus-pesan');
    const formHapus = document.querySelector('#form-hapus-computer');
    const btnBatalHapus = document.querySelector('#btn-batal-hapus');

    let selectedDeleteId = null;

    // UI State Helpers
    const renderLoadingState = () => {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'px-6 py-8 text-center text-blue-300';
        td.textContent = 'Memuat data komputer...';
        tr.appendChild(td);
        tableBody.replaceChildren(tr);
    };

    const renderEmptyState = () => {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'px-6 py-8 text-center text-gray-400';
        td.textContent = 'Belum ada data komputer yang cocok.';
        tr.appendChild(td);
        tableBody.replaceChildren(tr);
    };

    const renderErrorState = (pesan) => {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'px-6 py-8 text-center text-red-400';

        const p = document.createElement('p');
        p.className = 'mb-3';
        p.textContent = pesan || 'Gagal memuat data komputer.';

        const btnRetry = document.createElement('button');
        btnRetry.type = 'button';
        btnRetry.className = 'px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs';
        btnRetry.textContent = 'Coba Lagi';
        btnRetry.addEventListener('click', () => {
            muatDaftarComputer(searchInput ? searchInput.value.trim() : '');
        });

        td.append(p, btnRetry);
        tr.appendChild(td);
        tableBody.replaceChildren(tr);
    };

    const renderComputerRows = (data) => {
        const fragment = document.createDocumentFragment();

        data.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.className = 'computer-row hover:bg-white/10 transition';

            // No
            const tdNo = document.createElement('td');
            tdNo.className = 'px-4 py-5 text-center text-gray-400';
            tdNo.textContent = index + 1;

            // Nomor PC
            const tdNomor = document.createElement('td');
            tdNomor.className = 'px-6 py-5 text-center';
            const spanNomor = document.createElement('span');
            spanNomor.className = 'bg-blue-600/30 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold';
            spanNomor.textContent = `PC ${item.nomor_pc}`;
            tdNomor.appendChild(spanNomor);

            // Jenis PC
            const tdJenis = document.createElement('td');
            tdJenis.className = 'px-6 py-5 text-gray-200 font-medium';
            tdJenis.textContent = item.jenis_pc || '-';

            // Spesifikasi
            const tdSpek = document.createElement('td');
            tdSpek.className = 'px-6 py-5 text-gray-300';
            tdSpek.textContent = item.spesifikasi || '-';

            // Status
            const tdStatus = document.createElement('td');
            tdStatus.className = 'px-6 py-5 text-center';
            const spanStatus = document.createElement('span');
            spanStatus.className = `${getStatusBadgeClass(item.status)} px-3 py-1 rounded-full text-xs font-bold`;
            spanStatus.textContent = item.status || '-';
            tdStatus.appendChild(spanStatus);

            // Aksi (Edit + Delete)
            const tdAksi = document.createElement('td');
            tdAksi.className = 'px-6 py-5';
            const wrap = document.createElement('div');
            wrap.className = 'flex items-center justify-center gap-2';

            const linkEdit = document.createElement('a');
            linkEdit.href = `/computers/edit/${item.id_computer}`;
            linkEdit.className = 'bg-blue-500 hover:bg-blue-400 py-2 px-4 rounded transition text-white';
            linkEdit.textContent = 'Edit';

            const btnDelete = document.createElement('button');
            btnDelete.type = 'button';
            btnDelete.className = 'btn-delete-computer bg-red-500 hover:bg-red-400 py-2 px-4 rounded transition text-white';
            btnDelete.dataset.id = item.id_computer;
            btnDelete.dataset.nomor = item.nomor_pc;
            btnDelete.textContent = 'Delete';

            wrap.append(linkEdit, btnDelete);
            tdAksi.appendChild(wrap);

            tr.append(tdNo, tdNomor, tdJenis, tdSpek, tdStatus, tdAksi);
            fragment.appendChild(tr);
        });

        tableBody.replaceChildren(fragment);
    };

    const muatDaftarComputer = async (keyword = '') => {
        if (!tableBody) return;
        renderLoadingState();

        try {
            const url = keyword
                ? `/api/computers?q=${encodeURIComponent(keyword)}`
                : '/api/computers';

            const res = await fetch(url);
            const hasil = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
            }

            const data = hasil.data || [];
            if (countEl) countEl.textContent = data.length;

            if (data.length === 0) {
                renderEmptyState();
            } else {
                renderComputerRows(data);
            }
        } catch (err) {
            if (countEl) countEl.textContent = 0;
            renderErrorState(err.message);
        }
    };

    if (tableBody) {
        muatDaftarComputer();

        if (searchInput) {
            let searchTimer;
            searchInput.addEventListener('input', () => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => {
                    muatDaftarComputer(searchInput.value.trim());
                }, 300);
            });
        }

        if (modalHapus) {
            const closeModalHapus = () => {
                modalHapus.classList.add('hidden');
                selectedDeleteId = null;
            };

            tableBody.addEventListener('click', (e) => {
                const btnDelete = e.target.closest('.btn-delete-computer');
                if (!btnDelete) return;

                selectedDeleteId = btnDelete.dataset.id;
                modalPesan.textContent = `Yakin hapus komputer "PC ${btnDelete.dataset.nomor}"?`;
                modalHapus.classList.remove('hidden');
            });

            btnBatalHapus.addEventListener('click', closeModalHapus);
            modalHapus.addEventListener('click', (e) => {
                if (e.target === modalHapus) closeModalHapus();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') closeModalHapus();
            });

            formHapus.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (!selectedDeleteId) return;

                const btnConfirm = formHapus.querySelector('button[type="submit"]');
                if (btnConfirm) btnConfirm.disabled = true;

                try {
                    const res = await fetch(`/api/computers/${selectedDeleteId}`, {
                        method: 'DELETE'
                    });
                    const hasil = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(hasil.pesan || `HTTP Error ${res.status}`);

                    closeModalHapus();
                    tampilkanToast(hasil.pesan || 'Data komputer berhasil dihapus.');
                    await muatDaftarComputer(searchInput ? searchInput.value.trim() : '');
                } catch (err) {
                    closeModalHapus();
                    tampilkanToast(err.message, 'error');
                } finally {
                    if (btnConfirm) btnConfirm.disabled = false;
                }
            });
        }
    }

    // ==========================================
    // 2. HALAMAN FORM (tambah.ejs & edit.ejs):
    //    VALIDASI REGEX + MODAL + FETCH POST/PUT
    // ==========================================
    const computerForm = document.querySelector('#computer-form');
    const modalSimpan = document.querySelector('#modal-simpan-computer');
    const btnBatalSimpan = document.querySelector('#btn-batal-simpan');
    const btnYaSimpan = document.querySelector('#btn-ya-simpan');

    if (computerForm) {
        const nomorInput = document.querySelector('#nomor_pc');
        const jenisInput = document.querySelector('#jenis_pc');
        const spekInput = document.querySelector('#spesifikasi');
        const statusInput = document.querySelector('#status');

        const REGEX_ANGKA = /^[1-9]\d*$/;

        const setStatus = (input, errorId, valid, msg) => {
            const errEl = document.querySelector(errorId);
            if (!input || !errEl) return;
            input.classList.remove('input-valid', 'input-invalid');
            input.classList.add(valid ? 'input-valid' : 'input-invalid');
            errEl.textContent = valid ? '' : msg;
            errEl.classList.toggle('hidden', valid);
        };

        const cekNomor = () => {
            const ok = REGEX_ANGKA.test(nomorInput.value.trim());
            setStatus(nomorInput, '#error-nomor', ok, 'Nomor PC wajib berupa angka positif.');
            return ok;
        };

        if (nomorInput) nomorInput.addEventListener('input', cekNomor);

        const closeModalSimpan = () => {
            if (modalSimpan) modalSimpan.classList.add('hidden');
        };

        const kirimDataAPI = async (btnSubmit) => {
            const actionUrl = computerForm.getAttribute('action') || '';
            const isEdit = actionUrl.includes('/edit/');
            const editId = isEdit ? actionUrl.split('/edit/')[1] : null;

            const endpoint = isEdit ? `/api/computers/${editId}` : '/api/computers';
            const method = isEdit ? 'PUT' : 'POST';

            const payload = {
                nomor_pc: nomorInput.value.trim(),
                jenis_pc: jenisInput ? jenisInput.value : 'Reguler',
                spesifikasi: spekInput ? spekInput.value.trim() : '',
                status: statusInput ? statusInput.value : 'Tersedia'
            };

            if (btnSubmit) btnSubmit.disabled = true;

            try {
                const res = await fetch(endpoint, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const hasil = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(hasil.pesan || `HTTP Error ${res.status}`);

                closeModalSimpan();
                tampilkanToast(hasil.pesan || 'Data komputer berhasil disimpan.');
                setTimeout(() => {
                    window.location.href = '/computers';
                }, 700);
            } catch (err) {
                closeModalSimpan();
                tampilkanToast(err.message, 'error');
            } finally {
                if (btnSubmit) btnSubmit.disabled = false;
            }
        };

        computerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!cekNomor()) return;

            if (modalSimpan) {
                modalSimpan.classList.remove('hidden');
            } else {
                const btnSubmit = computerForm.querySelector('button[type="submit"]');
                kirimDataAPI(btnSubmit);
            }
        });

        if (modalSimpan) {
            btnYaSimpan.addEventListener('click', () => kirimDataAPI(btnYaSimpan));
            btnBatalSimpan.addEventListener('click', closeModalSimpan);
            modalSimpan.addEventListener('click', (e) => {
                if (e.target === modalSimpan) closeModalSimpan();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') closeModalSimpan();
            });
        }
    }
});