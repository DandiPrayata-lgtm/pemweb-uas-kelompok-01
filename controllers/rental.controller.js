const database = require('../config/database');
const RentalModel = require('../models/rental.model');

exports.getAllRentals = async (req, res) => {
    try {
        const rentalList = await RentalModel.getAll();

        res.render('pages/rentals/index', {
            pageTitle: 'Data Rental',
            rentalList,
            activePage: 'rentals'
        });

    } catch (error) {
        console.error('[ERROR] getAllRentals:', error);
        res.status(500).send('Gagal mengambil data rental.');
    }
};

exports.getCreateForm = async (req, res) => {
    try {
        const { members, computers } = await RentalModel.getOptions();

        res.render('pages/rentals/tambah', {
            pageTitle: 'Tambah Rental',
            members,
            computers,
            activePage: 'rentals'
        });

    } catch (error) {
        console.error('[ERROR] getCreateForm:', error);
        res.status(500).send('Gagal membuka form rental.');
    }
};

exports.createRental = async (req, res) => {
    try {
        const {
            id_member,
            id_computer,
            waktu_mulai,
            waktu_selesai,
            total_biaya
        } = req.body;

        if (!id_computer || !waktu_mulai) {
            return res.status(400).send('Komputer dan waktu mulai wajib diisi.');
        }

        await RentalModel.create({
            id_member,
            id_computer,
            waktu_mulai,
            waktu_selesai,
            total_biaya
        });

        console.log('[DATABASE] Rental berhasil ditambahkan.');

        res.redirect('/rentals');

    } catch (error) {
        console.error('[ERROR] createRental:', error);
        res.status(500).send('Gagal menyimpan data rental.');
    }
};

exports.getEditForm = async (req, res) => {
    try {
        const { id } = req.params;

        const rental = await RentalModel.getById(id);

        if (!rental) {
            return res.status(404).send('Data rental tidak ditemukan.');
        }

        const { members, computers } = await RentalModel.getOptions();

        res.render('pages/rentals/edit', {
            pageTitle: 'Edit Rental',
            rental,
            members,
            computers,
            activePage: 'rentals'
        });

    } catch (error) {
        console.error('[ERROR] getEditForm:', error);
        res.status(500).send('Gagal membuka form edit rental.');
    }
};

exports.updateRental = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            id_member,
            id_computer,
            waktu_mulai,
            waktu_selesai,
            total_biaya
        } = req.body;

        if (!id_computer || !waktu_mulai) {
            return res.status(400).send('Komputer dan waktu mulai wajib diisi.');
        }

        const result = await RentalModel.update(id, {
            id_member,
            id_computer,
            waktu_mulai,
            waktu_selesai,
            total_biaya
        });

        if (result.affectedRows === 0) {
            return res.status(404).send('Data rental tidak ditemukan.');
        }

        console.log(`[DATABASE] Rental ID ${id} berhasil diperbarui.`);

        res.redirect('/rentals');

    } catch (error) {
        console.error('[ERROR] updateRental:', error);
        res.status(500).send('Gagal memperbarui data rental.');
    }
};

exports.deleteRental = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await RentalModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).send('Data rental tidak ditemukan.');
        }

        console.log(`[DATABASE] Rental ID ${id} berhasil dihapus.`);

        res.redirect('/rentals');

    } catch (error) {
        console.error('[ERROR] deleteRental:', error);
        res.status(500).send('Gagal menghapus data rental.');
    }
};

// API !!!

const validateRentalPayload = (body) => {
    const { id_computer, waktu_mulai, total_biaya } = body;

    if (!id_computer || !/^[1-9]\d*$/.test(String(id_computer))) {
        return 'Validasi Gagal: kolom komputer wajib dipililh dengan ID valid.';
    }
    if (!waktu_mulai) {
        return 'Validasi gagal: kolom waktu mulai wajib diisi.';
    }
    if (total_biaya !== undefined && total_biaya !== null && total_biaya !== '') {
        if (!/^\d+$/.test(String(total_biaya))) {
            return 'Validasi gagal: total biaya harus berupa angka postiif.';
        }
    }
    return null;
};

exports.apiGetAllRentals = async (req, res) => {
    try {
        const keyword = (req.query.q || '').trim();
        const data = await RentalModel.getAll(keyword);

        res.status(200).json({
            sukses: true,
            pesan: 'Data rental berhasil dimuat.',
            total: data.length,
            data
        })
    } catch (err) {
        console.error('[API ERROR] apiGetAllRentals: ', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat data rental dari server.'
        });
    }
};

exports.apiGetRentalById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await RentalModel.getById(id);

        if(!data) {
            return res.status(400).json({
                sukses: false,
                pesan: 'Data rental tidak ditemukan.'
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: 'Data rental berhasil dimuat.',
            total: 1,
            data
        });
    } catch (err) {
        console.error('[API ERROR] apiGetRentalById:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat detail rental.'
        });
    }
};

exports.apiCreateRental = async (req, res) => {
    try {
        const errorMsg = validateRentalPayload(req.body);
        if (errorMsg) {
            return res.status(400).json({
                sukses: false,
                pesan: errorMsg
            })
        }

        const { id_member, id_computer, waktu_mulai, waktu_selesai, total_biaya } = req.body;
        const result = await RentalModel.create({
            id_member: id_member || null,
            id_computer,
            waktu_mulai, 
            waktu_selesai: waktu_selesai || null,
            total_biaya: total_biaya === '' ? null : total_biaya
        });

        res.status(201).json({
            sukses: true,
            pesan: 'Data rental berhasil ditambahkan.',
            total: 1,
            data: {
                insertId: result.insertId,
                id_member: id_member || null,
                id_computer,
                waktu_mulai,
                waktu_selesai: waktu_selesai || null,
                total_biaya: total_biaya === '' ? null : total_biaya
            }
        });
    } catch (err) {
        console.error('[API ERROR] apiCreateRental:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal menyimpan data rental ke database.'
        });
    }
};

exports.apiUpdateRental = async (req, res) => {
    try {
        const { id } = req.params;
        const errorMsg = validateRentalPayload(req.body);
        if (errorMsg) {
            return res.status(400).json({
                sukses: false,
                pesan: errorMsg
            });
        }

        const { id_member, id_computer, waktu_mulai, waktu_selesai, total_biaya } = req.body;
        const result = await RentalModel.update(id, {
            id_member: id_member || null,
            id_computer, 
            waktu_mulai,
            waktu_selesai: waktu_selesai || null,
            total_biaya: total_biaya === '' ? null : total_biaya
        });

        if (result.affectedRows === 0) {
            return res.status(400).json({
                sukses: false,
                pesan: 'Data rental tidak ditemukan.'
            });
        }

        const update = await RentalModel.getById(id);

        res.status(200).json({
            sukses: true,
            pesan: 'Data rental berhasil diperbarui.',
            total: 1,
            data: update
        });

    } catch (err) {
        console.error('[API ERROR] apiUpdateRental:', err);
        res.status(500).json({
            sukses: false, 
            pesan: 'Gagal memperbarui data rental.'
        });
    }
};

exports.apiDeleteRental = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await RentalModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data rental tidak ditemukan.'
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: 'Data rental berhasil dihapus.',
            total: 0,
            data: null
        })

    } catch (err) {
        console.error('[API ERROR] apiDeleteRental:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal menghapus data rental.'
        });
    }
};