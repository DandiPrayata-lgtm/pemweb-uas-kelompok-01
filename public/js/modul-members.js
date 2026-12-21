(() => {
    const tableBody = document.getElementById('memberTableBody');
    const deleteModal = document.getElementById('deleteModal');
    const deleteMemberName = document.getElementById('deleteMemberName');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

    let pendingDeleteForm = null;

    const openDeleteModal = (form, memberName) => {
        if (!deleteModal) return;
        pendingDeleteForm = form;
        deleteMemberName.textContent = memberName || 'member ini'; 
        deleteModal.classList.remove('hidden');
        deleteModal.classList.add('flex');
    };

    const closeDeleteModal = () => {
        if (!deleteModal) return;
        pendingDeleteForm = null;
        deleteModal.classList.add('hidden');
        deleteModal.classList.remove('flex');
    };

    if (tableBody) {
        tableBody.addEventListener('click', (event) => {
            const deleteBtn = event.target.closest('.btn-delete-member');
            if (!deleteBtn) return;

            const form = deleteBtn.closest('form');
            openDeleteModal(form, deleteBtn.dataset.nama);
        });
    }

    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', () => {
            if (pendingDeleteForm) pendingDeleteForm.submit();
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

    const searchInput = document.getElementById('searchMember');
    const memberCounter = document.getElementById('memberCounter');
    const noSearchResultRow = document.getElementById('noSearchResultRow');

    const updateCounter = (visible, total) => {
        if (!memberCounter) return;
        memberCounter.textContent = `Menampilkan ${visible} dari ${total} member`;
    };

    if (searchInput && tableBody) {
        const rows = Array.from(tableBody.querySelectorAll('.member-row'));
        updateCounter(rows.length, rows.length);

        searchInput.addEventListener('input', () => {
            const keyword = searchInput.value.trim().toLowerCase();
            let visibleCount = 0;

            rows.forEach((row) => {
                const nama = (row.dataset.nama || '').toLowerCase();
                const hp = (row.dataset.hp || '').toLowerCase();
                const isMatch = nama.includes(keyword) || hp.includes(keyword);

                row.classList.toggle('hidden', !isMatch);
                if (isMatch) visibleCount++;
            });

            updateCounter(visibleCount, rows.length);

            if (noSearchResultRow) {
                const showEmpty = rows.length > 0 && visibleCount === 0;
                noSearchResultRow.classList.toggle('hidden', !showEmpty);
            }
        });
    }
})();