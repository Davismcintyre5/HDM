const router = require('express').Router();
const clientProjectsController = require('../../controllers/hdm/clientProjectsController');

router.get('/', clientProjectsController.list);
router.post('/', clientProjectsController.create);
router.get('/:id', clientProjectsController.get);
router.put('/:id', clientProjectsController.update);
router.post('/:id/tasks', clientProjectsController.addTask);
router.patch('/:id/tasks/:taskId', clientProjectsController.updateTask);
router.post('/:id/payments', clientProjectsController.addPayment);

module.exports = router;
