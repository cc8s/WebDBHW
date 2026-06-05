const express = require('express');
var router = express.Router();
var board = require('../lib/board');

router.get('/typeview', (req,res)=>{ board.typeview(req,res); });
router.get('/typecreate', (req,res)=>{ board.typecreate(req,res); });
router.post('/typecreate_process', (req,res)=>{ board.typecreate_process(req,res); });
router.get('/typeupdate/:typeId', (req,res)=>{ board.typeupdate(req,res); });
router.post('/typeupdate_process', (req,res)=>{ board.typeupdate_process(req,res); });
router.get('/typedelete/:typeId', (req,res)=>{ board.typedelete_process(req,res); });

router.get('/view/:typeId/:pNum', (req,res)=>{ board.view(req,res); });
router.get('/create/:typeId/:pNum', (req,res)=>{ board.create(req,res); });
router.post('/create_process', (req,res)=>{ board.create_process(req,res); });
router.get('/detail/:boardId/:typeId/:re_YN', (req,res)=>{ board.detail(req,res); });
router.get('/update/:boardId/:typeId/:pNum', (req,res)=>{ board.update(req,res); });
router.post('/update_process', (req,res)=>{ board.update_process(req,res); });
router.get('/delete/:boardId/:typeId/:pNum', (req,res)=>{ board.delete_process(req,res); });

router.get('/answer/:boardId/:typeId', (req,res)=>{ board.answer(req,res); });
router.post('/answer_process', (req,res)=>{ board.answer_process(req,res); });

module.exports = router;
