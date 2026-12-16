const router = require('express').Router();
const ctrl = require('../../controllers/hdm/reviewsController');
const { imageUpload } = require('../../middleware/global/upload');

router.get('/', ctrl.list);
router.post('/completion-email', ctrl.sendCompletionEmail);
router.put('/:id', ctrl.update);
router.post('/:id/images', imageUpload.array('images', 5), ctrl.uploadImages);
router.delete('/:id', ctrl.remove);

module.exports = router;
