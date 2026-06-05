const express = require('express');
var router = express.Router();
var table = require('../lib/table');

router.get('/', (req, res) => { table.tableManage(req, res); });
router.get('/view/:tableName', (req, res) => { table.tableView(req, res); });

module.exports = router;
