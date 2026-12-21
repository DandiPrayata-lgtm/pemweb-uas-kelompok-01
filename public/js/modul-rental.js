document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.querySelector('#rental-table-body');
  const modal = document.querySelector('#modal-hapus-rental');
  const modalPesan = document.querySelector('#modal-hapus-pesan');
  const formHapus = document.querySelector('#form-hapus-rental');
  const btnBatal = document.querySelector('#btn-batal-hapus');

  const rentalForm = document.querySelector('#rental-form');
  const modalSimpan = document.querySelector('#modal-simpan-rental');
  const btnBatalSimpan = document.querySelector('#btn-batal-simpan');
  const btnYaSimpan = document.querySelector('#btn-ya-simpan');

  const closeModal = () => {
    if (!modal) return;
    modal.classList.add('hidden');
    formHapus.action = '';
  };

  if (rentalForm && modalSimpan) {
    let sudahKonfirmasi = false;

    const closeModalSimpan = () => modalSimpan.classList.add('hidden');

    rentalForm.addEventListener('submit', (e) => {
        if (!sudahKonfirmasi) {
            e.preventDefault(); // Tahan submit, tampilkan modal dulu
            modalSimpan.classList.remove('hidden');
        }
    });

    btnYaSimpan.addEventListener('click', () => {
        sudahKonfirmasi = true;
        closeModalSimpan();
        rentalForm.submit();
    });

    btnBatalSimpan.addEventListener('click', closeModalSimpan);
    modalSimpan.addEventListener('click', (e) => {
        if (e.target === modalSimpan) closeModalSimpan();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModalSimpan();
    });
  }

  if (tableBody && modal) {
    tableBody.addEventListener('click', (e) => {
      const btnDelete = e.target.closest('.btn-delete-rental');
      if (!btnDelete) return;

      formHapus.action = btnDelete.dataset.url;
      modalPesan.textContent = `Yakin hapus rental milik "${btnDelete.dataset.member}" (PC ${btnDelete.dataset.pc})?`;
      modal.classList.remove('hidden');
    });

    btnBatal.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  const searchInput = document.querySelector('#search-rental');
  const countEl = document.querySelector('#rental-count');

  if (searchInput && tableBody) {
    searchInput.addEventListener('input', () => {
      const keyword = searchInput.value.trim().toLowerCase();
      const rows = tableBody.querySelectorAll('.rental-row');
      let tampil = 0;

      rows.forEach((row) => {
        const cocok = row.textContent.toLowerCase().includes(keyword);
        row.classList.toggle('row-hidden', !cocok);
        if (cocok) tampil++;
      });

      if (countEl) countEl.textContent = tampil;
    });
  }

  if (rentalForm) {
    const pcInput = document.querySelector('#id_computer');
    const mulaiInput = document.querySelector('#waktu_mulai');
    const biayaInput = document.querySelector('#total_biaya');

    const REGEX_ANGKA = /^\d+$/;
    const REGEX_WAKTU = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

    const setStatus = (input, errorId, valid, msg) => {
      const errEl = document.querySelector(errorId);
      input.classList.remove('input-valid', 'input-invalid');
      input.classList.add(valid ? 'input-valid' : 'input-invalid');
      errEl.textContent = valid ? '' : msg;
      errEl.classList.toggle('hidden', valid);
    };

    const cekPC = () => {
      const ok = REGEX_ANGKA.test(pcInput.value);
      setStatus(pcInput, '#error-pc', ok, 'Pilih komputer terlebih dahulu.');
      return ok;
    };

    const cekMulai = () => {
      const ok = REGEX_WAKTU.test(mulaiInput.value);
      setStatus(mulaiInput, '#error-mulai', ok, 'Waktu mulai wajib diisi.');
      return ok;
    };

    const cekBiaya = () => {
      const val = biayaInput.value.trim();
      const ok = val === '' || REGEX_ANGKA.test(val);
      setStatus(biayaInput, '#error-biaya', ok, 'Total biaya harus berupa angka positif.');
      return ok;
    };

    pcInput.addEventListener('change', cekPC);
    mulaiInput.addEventListener('input', cekMulai);
    biayaInput.addEventListener('input', cekBiaya);

    rentalForm.addEventListener('submit', (e) => {
      if (!cekPC() || !cekMulai() || !cekBiaya()) {
        e.preventDefault();
      }
    });
  }
});