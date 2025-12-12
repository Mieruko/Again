const express = require('express');
const router = express.Router();
const menuController = require('../controller/menuController');

// Menu CRUD
router.get('/api/menu', menuController.getAll);
router.post('/api/menu', menuController.create);
router.put('/api/menu/:id', menuController.update);
router.delete('/api/menu/:id', menuController.remove);

module.exports = router;
