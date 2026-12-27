const ProdukModel = require('../models/produk.model');

// READ: Menampilkan daftar produk
exports.getAllProducts = async (req, res) => {
    try {
        res.render('pages/produk/index', {
            pageTitle: 'Data Produk',
            activePage: 'products'
        });

    } catch (error) {
        console.error('[ERROR] getAllProducts:', error);
        res.status(500).send('Gagal mengambil data produk: ' + error.message);
    }
};

// CREATE: Menampilkan form tambah produk
exports.getCreateForm = async (req, res) => {
    try {
        res.render('pages/produk/tambah', {
            pageTitle: 'Tambah Produk',
            activePage: 'products'
        });

    } catch (error) {
        console.error('[ERROR] getCreateForm:', error);
        res.status(500).send('Gagal membuka form produk: ' + error.message);
    }
};

// CREATE: Menyimpan produk baru
exports.createProduct = async (req, res) => {
    try {
        const { nama_produk, kategori, harga, stok } = req.body;

        if (!nama_produk || harga === undefined || stok === undefined) {
            return res.status(400).send('Nama produk, harga, dan stok wajib diisi.');
        }

        await ProdukModel.create({
            nama_produk,
            kategori: kategori || 'Makanan',
            harga: harga,
            stok
        });

        console.log('[DATABASE] Produk berhasil ditambahkan.');
        res.redirect('/products?status=created');

    } catch (error) {
        console.error('[ERROR] createProduct:', error);
        res.status(500).send('Gagal menyimpan data produk: ' + error.message);
    }
};

// UPDATE: Menampilkan form edit produk
exports.getEditForm = async (req, res) => {
    try {
        const { id } = req.params;
        const produk = await ProdukModel.getById(id);

        if (!produk) {
            return res.status(404).send('Data produk tidak ditemukan.');
        }

        res.render('pages/produk/edit', {
            pageTitle: 'Edit Produk',
            produk,
            activePage: 'products'
        });

    } catch (error) {
        console.error('[ERROR] getEditForm:', error);
        res.status(500).send('Gagal membuka form edit produk: ' + error.message);
    }
};

// UPDATE: Memperbarui produk
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama_produk, kategori, harga, stok } = req.body;

        if (!nama_produk || harga === undefined || stok === undefined) {
            return res.status(400).send('Nama produk, harga, dan stok wajib diisi.');
        }

        const result = await ProdukModel.update(id, {
            nama_produk,
            kategori,
            harga,
            stok
        });

        if (result.affectedRows === 0) {
            return res.status(404).send('Data produk tidak ditemukan.');
        }

        console.log(`[DATABASE] Produk ID ${id} berhasil diperbarui.`);
        res.redirect('/products?status=updated');

    } catch (error) {
        console.error('[ERROR] updateProduct:', error);
        res.status(500).send('Gagal memperbarui data produk: ' + error.message);
    }
};

// DELETE: Menghapus produk
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await ProdukModel.delete(id);

        if (result.affectedRows === 0) {
            return res.status(404).send('Data produk tidak ditemukan.');
        }

        console.log(`[DATABASE] Produk ID ${id} berhasil dihapus.`);
        res.redirect('/products?status=deleted');

    } catch (error) {
        console.error('[ERROR] deleteProduct:', error);
        res.status(500).send('Gagal menghapus data produk: ' + error.message);
    }
};

const KATEGORI_VALID = ['Makanan', 'Minuman', 'Cemilan'];

const kirimSukses = (res, status, pesan, data, tambahan = {}) =>
    res.status(status).json({ sukses: true, pesan, ...tambahan, data });

const kirimGagal = (res, status, pesan) =>
    res.status(status).json({ sukses: false, pesan });

const galatServer = (res, namaFungsi, err) => {
    console.error(`[ERROR] ${namaFungsi}:`, err);
    return kirimGagal(res, 500, 'Terjadi kesalahan pada server. Silakan coba lagi.');
};

const idValid = (id) => /^\d+$/.test(String(id));

// Validasi ulang seluruh field req.body di server
function validasiProduk(body) {
    const b = body ?? {};
    const nama_produk = String(b.nama_produk ?? '').trim();
    const kategori = String(b.kategori ?? '').trim();
    const harga = String(b.harga ?? '').trim();
    const stok = String(b.stok ?? '').trim();

    if (!/^[A-Za-z0-9\s\-+().,&]{3,60}$/.test(nama_produk)) {
        return { error: 'Validasi gagal: nama produk 3-60 karakter (huruf, angka, spasi, dan - + ( ) . , &).' };
    }
    if (!KATEGORI_VALID.includes(kategori)) {
        return { error: 'Validasi gagal: kategori harus Makanan, Minuman, atau Cemilan.' };
    }
    if (!/^[1-9]\d{2,8}$/.test(harga)) {
        return { error: 'Validasi gagal: harga harus angka bulat minimal 100.' };
    }
    if (!/^\d{1,5}$/.test(stok)) {
        return { error: 'Validasi gagal: stok harus angka bulat 0-99999.' };
    }

    return { data: { nama_produk, kategori, harga: Number(harga), stok: Number(stok) } };
}

// GET /api/products?q=...
exports.apiGetAll = async (req, res) => {
    try {
        const q = String(req.query.q ?? '').trim();
        const rows = q ? await ProdukModel.search(q) : await ProdukModel.getAll();

        return kirimSukses(res, 200, 'Data berhasil dimuat', rows, { total: rows.length });
    } catch (err) {
        return galatServer(res, 'apiGetAll', err);
    }
};

// GET /api/products/:id
exports.apiGetById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!idValid(id)) return kirimGagal(res, 404, 'Data produk tidak ditemukan.');

        const produk = await ProdukModel.getById(id);
        if (!produk) return kirimGagal(res, 404, 'Data produk tidak ditemukan.');

        return kirimSukses(res, 200, 'Data berhasil dimuat', produk);
    } catch (err) {
        return galatServer(res, 'apiGetById', err);
    }
};

// POST /api/products
exports.apiCreate = async (req, res) => {
    try {
        const v = validasiProduk(req.body);
        if (v.error) return kirimGagal(res, 400, v.error);

        // ProdukModel.create harus mengembalikan hasil query INSERT (berisi insertId)
        const hasil = await ProdukModel.create(v.data);

        return kirimSukses(res, 201, 'Produk berhasil ditambahkan', {
            id_produk: hasil?.insertId,
            ...v.data
        });
    } catch (err) {
        return galatServer(res, 'apiCreate', err);
    }
};

// PUT /api/products/:id
exports.apiUpdate = async (req, res) => {
    try {
        const { id } = req.params;

        const v = validasiProduk(req.body);
        if (v.error) return kirimGagal(res, 400, v.error);

        if (!idValid(id)) return kirimGagal(res, 404, 'Data produk tidak ditemukan.');

        const ada = await ProdukModel.getById(id);
        if (!ada) return kirimGagal(res, 404, 'Data produk tidak ditemukan.');

        await ProdukModel.update(id, v.data);

        const terbaru = await ProdukModel.getById(id);
        return kirimSukses(res, 200, 'Produk berhasil diperbarui', terbaru);
    } catch (err) {
        return galatServer(res, 'apiUpdate', err);
    }
};

// DELETE /api/products/:id
exports.apiDelete = async (req, res) => {
    try {
        const { id } = req.params;
        if (!idValid(id)) return kirimGagal(res, 404, 'Data produk tidak ditemukan.');

        const hasil = await ProdukModel.delete(id);
        if (hasil.affectedRows === 0) return kirimGagal(res, 404, 'Data produk tidak ditemukan.');

        return kirimSukses(res, 200, 'Produk berhasil dihapus', { id_produk: Number(id) });
    } catch (err) {
        // Produk masih dipakai tabel lain (foreign key)
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            console.error('[ERROR] apiDelete (foreign key):', err);
            return kirimGagal(res, 409, 'Produk tidak dapat dihapus karena masih dipakai data lain.');
        }
        return galatServer(res, 'apiDelete', err);
    }
};