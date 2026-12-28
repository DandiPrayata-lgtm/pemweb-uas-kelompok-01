const express = require('express');
const router = express.Router();

const produkController = require('../controllers/produk.controller');

// READ 
router.get('/products', produkController.getAllProducts);

// CREATE 
router.get('/products/tambah', produkController.getCreateForm);
router.post('/products/create', produkController.createProduct);

// UPDATE 
router.get('/products/edit/:id', produkController.getEditForm);
router.post('/products/edit/:id', produkController.updateProduct);

// DELETE 
router.post('/products/delete/:id', produkController.deleteProduct);

router.get('/api/products', produkController.apiGetAll);
router.get('/api/products/:id', produkController.apiGetById);
router.post('/api/products', produkController.apiCreate);
router.put('/api/products/:id', produkController.apiUpdate);
router.delete('/api/products/:id', produkController.apiDelete);


module.exports = router;