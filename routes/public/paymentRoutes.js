const router = require('express').Router();
const ctrl = require('../../controllers/hdm/paymentRequestsController');
const limiter = require('../../middleware/global/rateLimiter');

router.post('/', limiter.mpesa, ctrl.createPublic);
router.get('/:id', limiter.publicRead, ctrl.getPublicStatus);
router.get('/:id/receipt.pdf', limiter.publicRead, ctrl.downloadReceipt);

module.exports = router;
