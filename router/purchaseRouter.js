const express = require('express');
var router = express.Router();
var purchase = require('../lib/purchase');

router.get('/detail/:prodId', (req, res) => { purchase.purchasedetail(req, res); });
router.post('/buy_process', (req, res) => { purchase.buy_process(req, res); });
router.get('/', (req, res) => { purchase.purchase(req, res); });
router.get('/cancel/:purchaseId', (req, res) => { purchase.cancel(req, res); });
router.post('/cart_process', (req, res) => { purchase.cart_process(req, res); });
router.get('/cart', (req, res) => { purchase.cart(req, res); });
router.post('/cartdelete_process', (req, res) => { purchase.cartdelete_process(req, res); });
router.post('/cartbuy_process', (req, res) => { purchase.cartbuy_process(req, res); });

module.exports = router;
