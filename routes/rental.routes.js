const express = require('express');
const router = express.Router();

const rentalController = require('../controllers/rental.controller');

router.get('/rentals', rentalController.getAllRentals);
router.get('/rentals/tambah', rentalController.getCreateForm);
router.post('/rentals/create', rentalController.createRental);
router.get('/rentals/edit/:id', rentalController.getEditForm);
router.post('/rentals/edit/:id', rentalController.updateRental);
router.post('/rentals/delete/:id', rentalController.deleteRental);

router.get('/api/rentals', rentalController.apiGetAllRentals);
router.get('/api/rentals/:id', rentalController.apiGetRentalById);
router.post('/api/rentals', rentalController.apiCreateRental);
router.put('/api/rentals/:id', rentalController.apiUpdateRental);
router.delete('/api/rentals/:id', rentalController.apiDeleteRental);

module.exports = router;