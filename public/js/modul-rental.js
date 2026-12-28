document.addEventListener('DOMContentLoaded', () => {
  const tampilkanToast = (pesan, tipe = 'success') => {
    let toast = document.querySelector('#rental-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'rental-toast';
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

  const formatTanggalIndo = (value) => {
    if (!value) return '-';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRupiah = (value) => {
    if (value === null || value === undefined || value === '') return '-';
    return `Rp ${Number(value).toLocaleString('id-ID')}`;
  };

  const tableBody = document.querySelector('#rental-table-body');
  const searchInput = document.querySelector('#search-rental');
  const countEl = document.querySelector('#rental-count');
  const modalHapus = document.querySelector('#modal-hapus-rental');
  const modalPesan = document.querySelector('#modal-hapus-pesan');
  const formHapus = document.querySelector('#form-hapus-rental');
  const btnBatalHapus = document.querySelector('#btn-batal-hapus');

  let selectedDeleteId = null;

  const renderLoadingState = () => {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'px-6 py-8 text-center text-blue-300';
    td.textContent = 'Memuat data rental...';
    tr.appendChild(td);
    tableBody.replaceChildren(tr);
  };

  const renderEmptyState = () => {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'px-6 py-8 text-center text-gray-400';
    td.textContent = 'Belum ada data rental yang cocok.';
    tr.appendChild(td);
    tableBody.replaceChildren(tr);
  };

  const renderErrorState = (pesan) => {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'px-6 py-8 text-center text-red-400';

    const p = document.createElement('p');
    p.className = 'mb-3';
    p.textContent = pesan || 'Gagal memuat data rental.';

    const btnRetry = document.createElement('button');
    btnRetry.type = 'button';
    btnRetry.className = 'px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs';
    btnRetry.textContent = 'Coba Lagi';
    btnRetry.addEventListener('click', () => {
      muatDaftarRental(searchInput ? searchInput.value.trim() : '');
    });

    td.append(p, btnRetry);
    tr.appendChild(td);
    tableBody.replaceChildren(tr);
  };

  const renderRentalRows = (data) => {
    const fragment = document.createDocumentFragment();

    data.forEach((item, index) => {
      const tr = document.createElement('tr');
      tr.className = 'rental-row hover:bg-white/10 transition';

      // No
      const tdNo = document.createElement('td');
      tdNo.className = 'px-4 py-5 text-center text-gray-400';
      tdNo.textContent = index + 1;

      // Member
      const tdMember = document.createElement('td');
      tdMember.className = 'px-6 py-5';
      tdMember.textContent = item.nama_member || 'Tanpa Member';

      // Komputer
      const tdPC = document.createElement('td');
      tdPC.className = 'px-6 py-5 text-center';
      const spanPC = document.createElement('span');
      spanPC.className = 'bg-blue-600/30 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold';
      spanPC.textContent = `PC ${item.nomor_pc}`;
      tdPC.appendChild(spanPC);

      // Waktu Mulai
      const tdMulai = document.createElement('td');
      tdMulai.className = 'px-6 py-5 text-gray-300';
      tdMulai.textContent = formatTanggalIndo(item.waktu_mulai);

      // Waktu Selesai
      const tdSelesai = document.createElement('td');
      tdSelesai.className = 'px-6 py-5 text-gray-300';
      tdSelesai.textContent = formatTanggalIndo(item.waktu_selesai);

      // Total Biaya
      const tdBiaya = document.createElement('td');
      tdBiaya.className = 'px-6 py-5 text-gray-200 font-medium';
      tdBiaya.textContent = formatRupiah(item.total_biaya);

      // Aksi (Edit + Delete)
      const tdAksi = document.createElement('td');
      tdAksi.className = 'px-6 py-5';
      const wrap = document.createElement('div');
      wrap.className = 'flex items-center justify-center gap-2';

      const linkEdit = document.createElement('a');
      linkEdit.href = `/rentals/edit/${item.id_rental}`;
      linkEdit.className = 'bg-blue-500 hover:bg-blue-400 py-2 px-4 rounded transition text-white';
      linkEdit.textContent = 'Edit';

      const btnDelete = document.createElement('button');
      btnDelete.type = 'button';
      btnDelete.className = 'btn-delete-rental bg-red-500 hover:bg-red-400 py-2 px-4 rounded transition text-white';
      btnDelete.dataset.id = item.id_rental;
      btnDelete.dataset.member = item.nama_member || 'Tanpa Member';
      btnDelete.dataset.pc = item.nomor_pc;
      btnDelete.textContent = 'Delete';

      wrap.append(linkEdit, btnDelete);
      tdAksi.appendChild(wrap);

      tr.append(tdNo, tdMember, tdPC, tdMulai, tdSelesai, tdBiaya, tdAksi);
      fragment.appendChild(tr);
    });

    tableBody.replaceChildren(fragment);
  };

  const muatDaftarRental = async (keyword = '') => {
    if (!tableBody) return;
    renderLoadingState();

    try {
      const url = keyword
        ? `/api/rentals?q=${encodeURIComponent(keyword)}`
        : '/api/rentals';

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
        renderRentalRows(data);
      }
    } catch (err) {
      if (countEl) countEl.textContent = 0;
      renderErrorState(err.message);
    }
  };

  if (tableBody) {
    muatDaftarRental();

    if (searchInput) {
      let searchTimer;
      searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          muatDaftarRental(searchInput.value.trim());
        }, 300);
      });
    }

    if (modalHapus) {
      const closeModalHapus = () => {
        modalHapus.classList.add('hidden');
        selectedDeleteId = null;
      };

      tableBody.addEventListener('click', (e) => {
        const btnDelete = e.target.closest('.btn-delete-rental');
        if (!btnDelete) return;

        selectedDeleteId = btnDelete.dataset.id;
        modalPesan.textContent = `Yakin hapus rental milik "${btnDelete.dataset.member}" (PC ${btnDelete.dataset.pc})?`;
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
          const res = await fetch(`/api/rentals/${selectedDeleteId}`, {
            method: 'DELETE'
          });
          const hasil = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(hasil.pesan || `HTTP Error ${res.status}`);

          closeModalHapus();
          tampilkanToast(hasil.pesan || 'Data rental berhasil dihapus.');
          await muatDaftarRental(searchInput ? searchInput.value.trim() : '');
        } catch (err) {
          closeModalHapus();
          tampilkanToast(err.message, 'error');
        } finally {
          if (btnConfirm) btnConfirm.disabled = false;
        }
      });
    }
  }

  const rentalForm = document.querySelector('#rental-form');
  const modalSimpan = document.querySelector('#modal-simpan-rental');
  const btnBatalSimpan = document.querySelector('#btn-batal-simpan');
  const btnYaSimpan = document.querySelector('#btn-ya-simpan');

  if (rentalForm) {
    const memberInput = document.querySelector('#id_member');
    const pcInput = document.querySelector('#id_computer');
    const mulaiInput = document.querySelector('#waktu_mulai');
    const selesaiInput = document.querySelector('#waktu_selesai');
    const biayaInput = document.querySelector('#total_biaya');

    const REGEX_ANGKA = /^\d+$/;
    const REGEX_WAKTU = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

    const setStatus = (input, errorId, valid, msg) => {
      const errEl = document.querySelector(errorId);
      if (!input || !errEl) return;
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

    const closeModalSimpan = () => {
      if (modalSimpan) modalSimpan.classList.add('hidden');
    };

    const kirimDataAPI = async (btnSubmit) => {
      const actionUrl = rentalForm.getAttribute('action') || '';
      const isEdit = actionUrl.includes('/edit/');
      const editId = isEdit ? actionUrl.split('/edit/')[1] : null;

      const endpoint = isEdit ? `/api/rentals/${editId}` : '/api/rentals';
      const method = isEdit ? 'PUT' : 'POST';

      const payload = {
        id_member: memberInput ? memberInput.value || null : null,
        id_computer: pcInput.value,
        waktu_mulai: mulaiInput.value,
        waktu_selesai: selesaiInput ? selesaiInput.value || null : null,
        total_biaya: biayaInput.value.trim()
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
        tampilkanToast(hasil.pesan || 'Data rental berhasil disimpan.');
        setTimeout(() => {
          window.location.href = '/rentals';
        }, 700);
      } catch (err) {
        closeModalSimpan();
        tampilkanToast(err.message, 'error');
      } finally {
        if (btnSubmit) btnSubmit.disabled = false;
      }
    };

    rentalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cekPC() || !cekMulai() || !cekBiaya()) return;

      if (modalSimpan) {
        modalSimpan.classList.remove('hidden');
      } else {
        const btnSubmit = rentalForm.querySelector('button[type="submit"]');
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