var db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {
    view: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var sql = menuSql + 'SELECT * FROM person ORDER BY loginid;';
        db.query(sql, (error, results) => {
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'person.ejs',
                boardtypes: results[0],
                categories: results[1],
                persons: results[2]
            };
            res.render('mainFrame', context, (err, html) => {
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
                body: 'personCU.ejs',
                mode: 'create',
                formAction: '/person/create_process',
                data: {},
                boardtypes: results[0],
                categories: results[1]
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
        var sql = 'INSERT INTO person (loginid, password, name, mf, address, tel, birth, class) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
        db.query(sql, [
            sanitizeHtml(post.loginid),
            sanitizeHtml(post.password),
            sanitizeHtml(post.name),
            sanitizeHtml(post.mf),
            sanitizeHtml(post.address),
            sanitizeHtml(post.tel),
            sanitizeHtml(post.birth),
            sanitizeHtml(post.class)
        ], (error) => {
            res.redirect('/person/view');
        });
    },

    update: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var loginId = req.params.loginId;
        var sql = menuSql + 'SELECT * FROM person WHERE loginid=?;';
        db.query(sql, [loginId], (error, results) => {
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'personCU.ejs',
                mode: 'update',
                formAction: '/person/update_process',
                data: results[2][0],
                boardtypes: results[0],
                categories: results[1]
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
        var sql = 'UPDATE person SET password=?, name=?, mf=?, address=?, tel=?, birth=?, class=? WHERE loginid=?';
        db.query(sql, [
            sanitizeHtml(post.password),
            sanitizeHtml(post.name),
            sanitizeHtml(post.mf),
            sanitizeHtml(post.address),
            sanitizeHtml(post.tel),
            sanitizeHtml(post.birth),
            sanitizeHtml(post.class),
            post.loginid
        ], (error) => {
            res.redirect('/person/view');
        });
    },

    delete_process: (req, res) => {
        var { cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var loginId = req.params.loginId;
        db.query('DELETE FROM person WHERE loginid=?', [loginId], (error) => {
            res.redirect('/person/view');
        });
    }
};
