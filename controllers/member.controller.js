const MemberModel = require('../models/member.model');

// READ: Menampilkan daftar member
exports.getAllMembers = async (req, res) => {
    try {
        const memberList = await MemberModel.getAll();

        res.render('pages/members/index', {
            pageTitle: 'Data Member',
            memberList,
            activePage: 'members'
        });

    } catch (error) {
        console.error('[ERROR] getAllMembers:', error);
        res.status(500).send('Gagal mengambil data member.');
    }
};


// CREATE: Menampilkan form tambah
exports.getCreateForm = async (req, res) => {
    try {
        const { members, computers } = await MemberModel.getOptions();

        res.render('pages/members/tambah', {
            pageTitle: 'Tambah Member',
            members,
            computers,
            activePage: 'members'
        });

    } catch (error) {
        console.error('[ERROR] getCreateForm:', error);
        res.status(500).send('Gagal membuka form member.');
    }
};


// CREATE: Menyimpan member baru
exports.createMember = async (req, res) => {
    try {
        const {
            nama,
            no_hp,
            saldo,
            tanggal_daftar
        } = req.body;

        if (!nama || !no_hp) {
            return res.status(400).send('Nama dan No HP wajib diisi.');
        }

        await MemberModel.create({
            nama,
            no_hp,
            saldo,
            tanggal_daftar
        });

        console.log('[DATABASE] Member berhasil ditambahkan.');

        res.redirect('/members');

    } catch (error) {
        console.error('[ERROR] createMember:', error);
        res.status(500).send('Gagal menyimpan data member.');
    }
};


// UPDATE: Menampilkan form edit
exports.getEditForm = async (req, res) => {
    try {
        const { id } = req.params;

        const member = await MemberModel.getById(id);

        if (!member) {
            return res.status(404).send('Data member tidak ditemukan.');
        }

        const { members, computers } = await MemberModel.getOptions();

        res.render('pages/members/edit', {
            pageTitle: 'Edit Member',
            member,
            members,
            computers,
            activePage: 'members'
        });

    } catch (error) {
        console.error('[ERROR] getEditForm:', error);
        res.status(500).send('Gagal membuka form edit member.');
    }
};


// UPDATE: Memperbarui member
exports.updateMember = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nama,
            no_hp,
            saldo,
            tanggal_daftar
        } = req.body;

        if (!nama || !no_hp) {
            return res.status(400).send('Nama dan No HP wajib diisi.');
        }

        const result = await MemberModel.update(id, {
            nama,
            no_hp,
            saldo,
            tanggal_daftar
        });

        if (result.affectedRows === 0) {
            return res.status(404).send('Data member tidak ditemukan.');
        }

        console.log(`[DATABASE] Member ID ${id} berhasil diperbarui.`);

        res.redirect('/members');

    } catch (error) {
        console.error('[ERROR] updateMember:', error);
        res.status(500).send('Gagal memperbarui data member.');
    }
};


// DELETE: Menghapus member
exports.deleteMember = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await MemberModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).send('Data member tidak ditemukan.');
        }

        console.log(`[DATABASE] Member ID ${id} berhasil dihapus.`);

        res.redirect('/members');

    } catch (error) {
        console.error('[ERROR] deleteMember:', error);
        res.status(500).send('Gagal menghapus data member.');
    }
};


// PART API 
const validateMemberPayload = (body = {}) => {
    const { nama, no_hp, saldo, tanggal_daftar } = body;

    if (!nama || String(nama).trim().length < 2) {
        return 'Validasi gagal: kolom nama wajib diisi (minimal 2 karakter).';
    }
    if (!no_hp || !/^[0-9]{10,15}$/.test(String(no_hp).trim())) {
        return 'Validasi gagal: nomor HP wajib berupa 10-15 digit angka.';
    }
    if (saldo !== undefined && saldo !== null && saldo !== '') {
        if (!/^\d+$/.test(String(saldo))) {
            return 'Validasi gagal: saldo harus berupa angka positif.';
        }
    }
    if (!tanggal_daftar) {
        return 'Validasi gagal: kolom tanggal daftar wajib diisi.';
    }
    return null;
};

exports.apiGetAllMembers = async (req, res) => {
    try {
        const keyword = (req.query.q || '').trim();
        const data = await MemberModel.getAll(keyword);

        res.status(200).json({
            sukses: true,
            pesan: 'Data member berhasil dimuat.',
            total: data.length,
            data
        });
    } catch (err) {
        console.error('[API ERROR] apiGetAllMembers:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat data member dari server.'
        });
    }
};

exports.apiGetMemberById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await MemberModel.getById(id);

        if (!data) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data member tidak ditemukan.'
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: 'Data member berhasil dimuat.',
            total: 1,
            data
        });
    } catch (err) {
        console.error('[API ERROR] apiGetMemberById:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat detail member.'
        });
    }
};

exports.apiCreateMember = async (req, res) => {
    try {
        const errorMsg = validateMemberPayload(req.body);
        if (errorMsg) {
            return res.status(400).json({
                sukses: false,
                pesan: errorMsg
            });
        }

        const { nama, no_hp, saldo, tanggal_daftar } = req.body;
        const saldoVal = saldo === undefined || saldo === null || saldo === '' ? 0 : Number(saldo);

        const result = await MemberModel.create({
            nama: String(nama).trim(),
            no_hp: String(no_hp).trim(),
            saldo: saldoVal,
            tanggal_daftar
        });

        res.status(201).json({
            sukses: true,
            pesan: 'Data member berhasil ditambahkan.',
            total: 1,
            data: {
                insertId: result.insertId,
                nama: String(nama).trim(),
                no_hp: String(no_hp).trim(),
                saldo: saldoVal,
                tanggal_daftar
            }
        });
    } catch (err) {
        console.error('[API ERROR] apiCreateMember:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal menyimpan data member ke database.'
        });
    }
};

exports.apiUpdateMember = async (req, res) => {
    try {
        const { id } = req.params;
        const errorMsg = validateMemberPayload(req.body);
        if (errorMsg) {
            return res.status(400).json({
                sukses: false,
                pesan: errorMsg
            });
        }

        const { nama, no_hp, saldo, tanggal_daftar } = req.body;
        const saldoVal = saldo === undefined || saldo === null || saldo === '' ? 0 : Number(saldo);

        const result = await MemberModel.update(id, {
            nama: String(nama).trim(),
            no_hp: String(no_hp).trim(),
            saldo: saldoVal,
            tanggal_daftar
        });

        if (result.affectedRows === 0) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data member tidak ditemukan.'
            });
        }

        const updated = await MemberModel.getById(id);

        res.status(200).json({
            sukses: true,
            pesan: 'Data member berhasil diperbarui.',
            total: 1,
            data: updated
        });
    } catch (err) {
        console.error('[API ERROR] apiUpdateMember:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal memperbarui data member.'
        });
    }
};

exports.apiDeleteMember = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await MemberModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Data member tidak ditemukan.'
            });
        }

        res.status(200).json({
            sukses: true,
            pesan: 'Data member berhasil dihapus.',
            total: 0,
            data: null
        });
    } catch (err) {
        console.error('[API ERROR] apiDeleteMember:', err);
        res.status(500).json({
            sukses: false,
            pesan: 'Gagal menghapus data member.'
        });
    }
};