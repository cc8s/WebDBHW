var db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

module.exports = {
    login : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        var sql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
        db.query(sql, (error, results) => {
            var context = {
                who : name,
                login : login,
                body : 'login.ejs',
                cls : cls,
                boardtypes: results[0],
                categories: results[1]
            };
            req.app.render('mainFrame',context, (err, html)=>{
                res.end(html); })
        });
    },

    login_process : (req,res)=>{
        var post = req.body;
        var sntzedLoginid = sanitizeHtml(post.loginid);
        var sntzedPassword = sanitizeHtml(post.password);
        db.query('select count(*) as num from person where loginid = ? and password = ?',
        [sntzedLoginid,sntzedPassword],(error, results)=>{
            if (results[0].num === 1){
                db.query('select name, class,loginid from person where loginid = ? and password = ?',
                [sntzedLoginid,sntzedPassword],(error, result)=>{
                    req.session.is_logined = true;
                    req.session.loginid = result[0].loginid
                    req.session.name = result[0].name
                    req.session.cls = result[0].class
                    req.session.save(()=>{res.redirect('/')});
                })
            }
            else { req.session.is_logined = false;
                req.session.name = 'Guest';
                req.session.cls = 'NON';
                req.session.save(()=>{res.redirect('/')}); }
        }) },

    logout_process : (req, res) => {
        req.session.destroy((err)=>{
            res.redirect('/');
        });
    },

    register : (req, res) => {
        if (req.session.is_logined) return res.redirect('/');
        var {name, login, cls} = util.authIsOwner(req,res);
        var sql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
        db.query(sql, (error, results) => {
            var context = {
                who : 'Guest',
                login : false,
                cls : 'NON',
                body : 'personCU.ejs',
                mode : 'register',
                formAction : '/auth/register_process',
                data : {},
                boardtypes: results[0],
                categories: results[1]
            };
            req.app.render('mainFrame', context, (err, html) => {
                res.end(html); })
        });
    },

    register_process : (req, res) => {
        if (req.session.is_logined) return res.redirect('/');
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
            'CST'
        ], (error) => {
            res.redirect('/');
        });
    },
};
