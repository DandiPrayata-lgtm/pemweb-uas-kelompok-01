const express = require('express');
const router = express.Router();

const memberController = require('../controllers/member.controller');

// READ
router.get('/members', memberController.getAllMembers);

// CREATE
router.get('/members/tambah', memberController.getCreateForm);
router.post('/members/create', memberController.createMember);

// UPDATE
router.get('/members/edit/:id', memberController.getEditForm);
router.post('/members/edit/:id', memberController.updateMember);

// DELETE
router.post('/members/delete/:id', memberController.deleteMember);

// API
router.get('/api/members', memberController.apiGetAllMembers);
router.get('/api/members/:id', memberController.apiGetMemberById);
router.post('/api/members', memberController.apiCreateMember);
router.put('/api/members/:id', memberController.apiUpdateMember);
router.delete('/api/members/:id', memberController.apiDeleteMember);

module.exports = router;