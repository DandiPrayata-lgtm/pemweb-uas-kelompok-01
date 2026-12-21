document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.querySelector('#computer-table-body');
    const modalHapus = document.querySelector('#modal-hapus-computer');
    const modalPesan = document.querySelector('#modal-hapus-pesan');
    const formHapus = document.querySelector('#form-hapus-computer');
    const btnBatalHapus = document.querySelector('#btn-batal-hapus');

    const closeModalHapus = () => {
        if (!modalHapus) return;
        modalHapus.classList.add('hidden');
        formHapus.action = '';
    };

    if (tableBody && modalHapus) {
        tableBody.addEventListener('click', (e) => {
            const btnDelete = e.target.closest('.btn-delete-computer');
            if (!btnDelete) return;

            formHapus.action = btnDelete.dataset.url;
            modalPesan.textContent = `Yakin ingin menghapus PC ${btnDelete.dataset.nomor}?`;
            modalHapus.classList.remove('hidden');
        });

        btnBatalHapus.addEventListener('click', closeModalHapus);
        modalHapus.addEventListener('click', (e) => {
            if (e.target === modalHapus) closeModalHapus();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModalHapus();
        });
    }

   
    const searchInput = document.querySelector('#search-computer');
    const countEl = document.querySelector('#computer-count');

    if (searchInput && tableBody) {
        searchInput.addEventListener('input', () => {
            const keyword = searchInput.value.trim().toLowerCase();
            const rows = tableBody.querySelectorAll('.computer-row');
            let tampil = 0;

            rows.forEach((row) => {
                const cocok = row.textContent.toLowerCase().includes(keyword);
                row.classList.toggle('row-hidden', !cocok);
                if (cocok) tampil++;
            });

            if (countEl) countEl.textContent = tampil;
        });
    }

   
    const computerForm = document.querySelector('#computer-form');
    const modalSimpan = document.querySelector('#modal-simpan-computer');
    const btnBatalSimpan = document.querySelector('#btn-batal-simpan');
    const btnYaSimpan = document.querySelector('#btn-ya-simpan');

    if (computerForm) {
        const nomorInput = document.querySelector('#nomor_pc');
        const spekInput = document.querySelector('#spesifikasi');

        const REGEX_NOMOR_PC = /^[1-9]\d*$/; 
        const REGEX_SPEK = /^.{5,200}$/s;    

        const setStatus = (input, errorId, valid, msg) => {
            const errEl = document.querySelector(errorId);
            if (!input || !errEl) return;

            input.classList.remove('input-valid', 'input-invalid');
            input.classList.add(valid ? 'input-valid' : 'input-invalid');
            errEl.textContent = valid ? '' : msg; 
            errEl.classList.toggle('hidden', valid);
        };

        const cekNomor = () => {
            const ok = REGEX_NOMOR_PC.test(nomorInput.value.trim());
            setStatus(nomorInput, '#error-nomor-pc', ok, 'Nomor PC harus berupa angka bulat positif (minimal 1).');
            return ok;
        };

        const cekSpek = () => {
            const ok = REGEX_SPEK.test(spekInput.value.trim());
            setStatus(spekInput, '#error-spesifikasi', ok, 'Spesifikasi wajib diisi minimal 5 karakter.');
            return ok;
        };

        nomorInput.addEventListener('input', cekNomor);
        spekInput.addEventListener('input', cekSpek);

        let sudahKonfirmasi = false;
        const closeModalSimpan = () => {
            if (modalSimpan) modalSimpan.classList.add('hidden');
        };

        computerForm.addEventListener('submit', (e) => {
            if (!cekNomor() || !cekSpek()) {
                e.preventDefault();
                return;
            }

            if (modalSimpan && !sudahKonfirmasi) {
                e.preventDefault();
                modalSimpan.classList.remove('hidden');
            }
        });

        if (modalSimpan) {
            btnYaSimpan.addEventListener('click', () => {
                sudahKonfirmasi = true;
                closeModalSimpan();
                computerForm.submit();
            });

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