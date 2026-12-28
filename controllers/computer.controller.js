const ComputerModel = require('../models/computer.model');

// READ: Menampilkan daftar komputer
exports.getAllComputers = async (req, res) => {
    try {
        const computerList = await ComputerModel.getAll();

        res.render('pages/computers/index', {
            pageTitle: 'Data Komputer',
            computers: computerList, // Mengirimkan variabel 'computers' untuk EJS
            computerList,
            activePage: 'computers'
        });

    } catch (error) {
        console.error('[ERROR] getAllComputers:', error);
        res.status(500).send('Gagal mengambil data komputer.');
    }
};

// CREATE: Menampilkan form tambah
exports.getCreateForm = async (req, res) => {
    try {
        res.render('pages/computers/tambah', {
            pageTitle: 'Tambah Komputer',
            activePage: 'computers'
        });

    } catch (error) {
        console.error('[ERROR] getCreateForm:', error);
        res.status(500).send('Gagal membuka form komputer.');
    }
};

// CREATE: Menyimpan komputer baru
exports.createComputer = async (req, res) => {
    try {
        const {
            nomor_pc,
            jenis_pc,
            spesifikasi,
            status
        } = req.body;

        if (!nomor_pc) {
            return res.status(400).send('Nomor PC wajib diisi.');
        }

        await ComputerModel.create({
            nomor_pc,
            jenis_pc: jenis_pc || 'Reguler',
            spesifikasi,
            status: status || 'Tersedia'
        });

        console.log('[DATABASE] Komputer berhasil ditambahkan.');

        res.redirect('/computers');

    } catch (error) {
        console.error('[ERROR] createComputer:', error);
        res.status(500).send('Gagal menyimpan data komputer.');
    }
};

// UPDATE: Menampilkan form edit
exports.getEditForm = async (req, res) => {
    try {
        const { id } = req.params;

        const computer = await ComputerModel.getById(id);

        if (!computer) {
            return res.status(404).send('Data komputer tidak ditemukan.');
        }

        res.render('pages/computers/edit', {
            pageTitle: 'Edit Komputer',
            computer,
            activePage: 'computers'
        });

    } catch (error) {
        console.error('[ERROR] getEditForm:', error);
        res.status(500).send('Gagal membuka form edit komputer.');
    }
};

// UPDATE: Memperbarui komputer
exports.updateComputer = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nomor_pc,
            jenis_pc,
            spesifikasi,
            status
        } = req.body;

        if (!nomor_pc) {
            return res.status(400).send('Nomor PC wajib diisi.');
        }

        const result = await ComputerModel.update(id, {
            nomor_pc,
            jenis_pc,
            spesifikasi,
            status
        });

        if (result.affectedRows === 0) {
            return res.status(404).send('Data komputer tidak ditemukan.');
        }

        console.log(`[DATABASE] Komputer ID ${id} berhasil diperbarui.`);

        res.redirect('/computers');

    } catch (error) {
        console.error('[ERROR] updateComputer:', error);
        res.status(500).send('Gagal memperbarui data komputer.');
    }
};

// DELETE: Menghapus komputer
exports.deleteComputer = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await ComputerModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).send('Data komputer tidak ditemukan.');
        }

        console.log(`[DATABASE] Komputer ID ${id} berhasil dihapus.`);

        res.redirect('/computers');

    } catch (error) {
        console.error('[ERROR] deleteComputer:', error);
        res.status(500).send('Gagal menghapus data komputer.');
    }
};


// RESTful JSON API

const validateComputerPayload = (body) => {
    const { nomor_pc, jenis_pc, status } = body;

    if (!nomor_pc || !/^[1-9]\d*$/.test(String(nomor_pc))) {
        return 'Validasi gagal: nomor PC wajib berupa angka positif.';
    }
    if (jenis_pc && !['Reguler', 'VIP', 'Premium'].includes(jenis_pc)) {
        return 'Validasi gagal: jenis PC tidak valid.';
    }
    if (status && !['Tersedia', 'Digunakan', 'Maintenance'].includes(status)) {
        return 'Validasi gagal: status komputer tidak valid.';
    }
    return null;
};

// GET /api/computers?q=...
exports.apiGetAllComputers = async (req, res) => {
    try {
        const keyword = (req.query.q || '').trim();
        const data = await ComputerModel.getAll(keyword);

        res.status(200).json({
            sukses: true,
            pesan: 'Data komputer berhasil dimuat.',
            total: data.length,
            data
        });
    } catch (err) {
        console.error('[API ERROR] apiGetAllComputers:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat data komputer dari server.'
        });
    }
};

// GET /api/computers/:id
exports.apiGetComputerById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await ComputerModel.getById(id);

        if (!data) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data komputer tidak ditemukan.'
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: 'Detail komputer berhasil dimuat.',
            total: 1,
            data
        });
    } catch (err) {
        console.error('[API ERROR] apiGetComputerById:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat detail komputer.'
        });
    }
};

// POST /api/computers
exports.apiCreateComputer = async (req, res) => {
    try {
        const errorMsg = validateComputerPayload(req.body);
        if (errorMsg) {
            return res.status(400).json({
                sukses: false,
                pesan: errorMsg
            });
        }

        const { nomor_pc, jenis_pc, spesifikasi, status } = req.body;
        const payload = {
            nomor_pc,
            jenis_pc: jenis_pc || 'Reguler',
            spesifikasi: spesifikasi || '',
            status: status || 'Tersedia'
        };

        const result = await ComputerModel.create(payload);

        res.status(201).json({
            sukses: true,
            pesan: 'Data komputer berhasil ditambahkan.',
            total: 1,
            data: {
                insertId: result.insertId,
                ...payload
            }
        });
    } catch (err) {
        console.error('[API ERROR] apiCreateComputer:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal menyimpan data komputer ke database.'
        });
    }
};

// PUT /api/computers/:id
exports.apiUpdateComputer = async (req, res) => {
    try {
        const { id } = req.params;
        const errorMsg = validateComputerPayload(req.body);
        if (errorMsg) {
            return res.status(400).json({
                sukses: false,
                pesan: errorMsg
            });
        }

        const { nomor_pc, jenis_pc, spesifikasi, status } = req.body;
        const result = await ComputerModel.update(id, {
            nomor_pc,
            jenis_pc: jenis_pc || 'Reguler',
            spesifikasi: spesifikasi || '',
            status: status || 'Tersedia'
        });

        if (result.affectedRows === 0) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data komputer tidak ditemukan.'
            });
        }

        const updated = await ComputerModel.getById(id);

        res.status(200).json({
            sukses: true,
            pesan: 'Data komputer berhasil diperbarui.',
            total: 1,
            data: updated
        });
    } catch (err) {
        console.error('[API ERROR] apiUpdateComputer:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memperbarui data komputer.'
        });
    }
};

// DELETE /api/computers/:id
exports.apiDeleteComputer = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await ComputerModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data komputer tidak ditemukan.'
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: 'Data komputer berhasil dihapus.',
            total: 0,
            data: null
        });
    } catch (err) {
        console.error('[API ERROR] apiDeleteComputer:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal menghapus data komputer.'
        });
    }
};