const db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

var catSql = 'SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
var prodSql = `SELECT p.*, c.main_name, c.sub_name
               FROM product p
               LEFT JOIN (SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name
                          FROM code GROUP BY main_id, sub_id) c
               ON p.main_id=c.main_id AND p.sub_id=c.sub_id
               ORDER BY p.prod_id;`;

module.exports = {
    home : (req,res)=>{
        var {login, name, cls} = util.authIsOwner(req,res);
        var sql = 'select * from boardtype; ' + catSql + prodSql;
        db.query(sql,(error,results)=>{
            if(error){ console.error('home query error:', error); results = [[],[],[]]; }
            var context = {
                who : name,
                login: login,
                body : 'product.ejs',
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                products: results[2],
                showAdmin: false
            };
            res.render('mainFrame',context,(err,html)=>{
                if(err){ console.error('render error:', err); return res.status(500).send(err.message); }
                res.end(html)
            });
        });
    },

    categoryview : (req,res)=>{
        var {login, name, cls} = util.authIsOwner(req,res);
        var categ = req.params.categ;
        var parts = categ.split(':');
        var mainId = sanitizeHtml(parts[0]);
        var subId = sanitizeHtml(parts[1]);
        var filteredProdSql = `SELECT p.*, c.main_name, c.sub_name
               FROM product p
               LEFT JOIN (SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name
                          FROM code GROUP BY main_id, sub_id) c
               ON p.main_id=c.main_id AND p.sub_id=c.sub_id
               WHERE p.main_id='${mainId}' AND p.sub_id='${subId}'
               ORDER BY p.prod_id;`;
        var sql = 'select * from boardtype; ' + catSql + filteredProdSql;
        db.query(sql,(error,results)=>{
            if(error){ console.error('categoryview query error:', error); results = [[],[],[]]; }
            var context = {
                who : name,
                login: login,
                body : 'product.ejs',
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                products: results[2],
                showAdmin: false
            };
            res.render('mainFrame',context,(err,html)=>{
                if(err){ console.error('render error:', err); return res.status(500).send(err.message); }
                res.end(html)
            });
        });
    },

    search: (req, res) => {
        var {login, name, cls} = util.authIsOwner(req, res);
        var keyword = sanitizeHtml(req.body.search);
        var searchSql = `SELECT p.*, c.main_name, c.sub_name
               FROM product p
               LEFT JOIN (SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name
                          FROM code GROUP BY main_id, sub_id) c
               ON p.main_id=c.main_id AND p.sub_id=c.sub_id
               WHERE p.name LIKE '%${keyword}%' OR p.brand LIKE '%${keyword}%' OR p.supplier LIKE '%${keyword}%'
               ORDER BY p.prod_id;`;
        var sql = 'select * from boardtype; ' + catSql + searchSql;
        db.query(sql, (error, results) => {
            if (error) { console.error('search query error:', error); results = [[], [], []]; }
            var context = {
                who: name,
                login: login,
                body: 'product.ejs',
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                products: results[2],
                showAdmin: false
            };
            res.render('mainFrame', context, (err, html) => {
                if (err) { console.error('render error:', err); return res.status(500).send(err.message); }
                res.end(html);
            });
        });
    },

    detail: (req, res) => {
        var {login, name, cls} = util.authIsOwner(req, res);
        var prodId = req.params.prodId;
        var sql = 'select * from boardtype; ' + catSql + 'SELECT * FROM product WHERE prod_id=?;';
        db.query(sql, [prodId], (error, results) => {
            if (error) { console.error('detail query error:', error); return res.redirect('/'); }
            var context = {
                who: name,
                login: login,
                body: 'productDetail.ejs',
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                product: results[2][0]
            };
            res.render('mainFrame', context, (err, html) => {
                if (err) { console.error('render error:', err); return res.status(500).send(err.message); }
                res.end(html);
            });
        });
    },
};
