const express = require('express');
const router = express.Router();

const computerController = require('../controllers/computer.controller');

// READ 
router.get('/computers', computerController.getAllComputers);

// CREATE 
router.get('/computers/tambah', computerController.getCreateForm);
router.post('/computers/create', computerController.createComputer);

// UPDATE 
router.get('/computers/edit/:id', computerController.getEditForm);
router.post('/computers/edit/:id', computerController.updateComputer);

// DELETE 
router.post('/computers/delete/:id', computerController.deleteComputer);

// RESTful JSON API Routes
router.get('/api/computers', computerController.apiGetAllComputers);
router.get('/api/computers/:id', computerController.apiGetComputerById);
router.post('/api/computers', computerController.apiCreateComputer);
router.put('/api/computers/:id', computerController.apiUpdateComputer);
router.delete('/api/computers/:id', computerController.apiDeleteComputer);

module.exports = router;