const router = require('express').Router();
const ctrl = require('../../controllers/public/hdmReviewController');
const limiter = require('../../middleware/global/rateLimiter');

router.get('/', limiter.publicRead, ctrl.listApproved);
router.post('/', limiter.contact, ctrl.submit);

module.exports = router;
