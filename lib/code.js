var db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {
    view: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var sql = menuSql + 'SELECT * FROM code ORDER BY main_id, sub_id, start;';
        db.query(sql, (error, results) => {
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'code.ejs',
                boardtypes: results[0],
                categories: results[1],
                codes: results[2]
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
                body: 'codeCU.ejs',
                mode: 'create',
                formAction: '/code/create_process',
                data: {},
                orig: {},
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
        var sql = 'INSERT INTO code (main_id, sub_id, main_name, sub_name, start, end) VALUES (?, ?, ?, ?, ?, ?)';
        db.query(sql, [
            sanitizeHtml(post.main_id),
            sanitizeHtml(post.sub_id),
            sanitizeHtml(post.main_name),
            sanitizeHtml(post.sub_name),
            sanitizeHtml(post.start),
            sanitizeHtml(post.end)
        ], (error) => {
            res.redirect('/code/view');
        });
    },

    update: (req, res) => {
        var { name, login, cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var { main, sub, start } = req.params;
        var sql = menuSql + `SELECT * FROM code WHERE main_id=? AND sub_id=? AND start=?;`;
        db.query(sql, [main, sub, start], (error, results) => {
            var context = {
                who: name,
                login: login,
                cls: cls,
                body: 'codeCU.ejs',
                mode: 'update',
                formAction: '/code/update_process',
                data: results[2][0],
                orig: { main_id: main, sub_id: sub, start: start },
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
        var sql = 'UPDATE code SET main_id=?, sub_id=?, main_name=?, sub_name=?, start=?, end=? WHERE main_id=? AND sub_id=? AND start=?';
        db.query(sql, [
            sanitizeHtml(post.main_id),
            sanitizeHtml(post.sub_id),
            sanitizeHtml(post.main_name),
            sanitizeHtml(post.sub_name),
            sanitizeHtml(post.start),
            sanitizeHtml(post.end),
            post.orig_main_id,
            post.orig_sub_id,
            post.orig_start
        ], (error) => {
            res.redirect('/code/view');
        });
    },

    delete_process: (req, res) => {
        var { cls } = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var { main, sub, start } = req.params;
        db.query('DELETE FROM code WHERE main_id=? AND sub_id=? AND start=?',
        [main, sub, start], (error) => {
            res.redirect('/code/view');
        });
    }
};
