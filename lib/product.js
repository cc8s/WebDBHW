var db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {
    view: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        var sql = menuSql + `SELECT p.*, c.main_name, c.sub_name
                   FROM product p
                   LEFT JOIN (SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name
                              FROM code GROUP BY main_id, sub_id) c
                   ON p.main_id=c.main_id AND p.sub_id=c.sub_id
                   ORDER BY p.prod_id;`;
        db.query(sql, (error, results) => {
            if (error) { console.error('product view error:', error); results = [[],[],[]]; }
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'product.ejs',
                boardtypes: results[0],
                categories: results[1],
                products: results[2],
                showAdmin: true
            };
            res.render('mainFrame', context, (err, html) => {
                if (err) { console.error('render error:', err); return res.status(500).send(err.message); }
                res.end(html);
            });
        });
    },

    create: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        db.query(menuSql, (error, results) => {
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'productCU.ejs',
                mode: 'create',
                formAction: '/product/create_process',
                boardtypes: results[0],
                categories: results[1],
                data: {}
            };
            res.render('mainFrame', context, (err, html) => {
                res.end(html);
            });
        });
    },

    create_process: (req, res) => {
        var { cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        var category = post.category ? post.category.split(':') : ['', ''];
        var imageName = req.file ? req.file.filename : '';
        var sql = 'INSERT INTO product (main_id, sub_id, name, price, stock, brand, supplier, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
        db.query(sql, [
            category[0],
            category[1],
            sanitizeHtml(post.name),
            parseInt(post.price),
            parseInt(post.stock),
            sanitizeHtml(post.brand),
            sanitizeHtml(post.supplier),
            imageName
        ], (error) => {
            res.redirect('/product/view');
        });
    },

    update: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var prodId = req.params.prodId;
        var sql = menuSql + 'SELECT * FROM product WHERE prod_id=?;';
        db.query(sql, [prodId], (error, results) => {
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'productCU.ejs',
                mode: 'update',
                formAction: '/product/update_process',
                boardtypes: results[0],
                categories: results[1],
                data: results[2][0]
            };
            res.render('mainFrame', context, (err, html) => {
                res.end(html);
            });
        });
    },

    update_process: (req, res) => {
        var { cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        var category = post.category ? post.category.split(':') : ['', ''];
        var imageName = req.file ? req.file.filename : post.current_image;
        var sql = 'UPDATE product SET main_id=?, sub_id=?, name=?, price=?, stock=?, brand=?, supplier=?, image=? WHERE prod_id=?';
        db.query(sql, [
            category[0],
            category[1],
            sanitizeHtml(post.name),
            parseInt(post.price),
            parseInt(post.stock),
            sanitizeHtml(post.brand),
            sanitizeHtml(post.supplier),
            imageName,
            post.prod_id
        ], (error) => {
            res.redirect('/product/view');
        });
    },

    delete_process: (req, res) => {
        var { cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var prodId = req.params.prodId;
        db.query('DELETE FROM product WHERE prod_id=?', [prodId], (error) => {
            res.redirect('/product/view');
        });
    }
};
