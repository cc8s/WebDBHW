var db = require('./db');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {

    customeranal : (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if(cls !== 'CEO') return res.redirect('/');
        db.query(menuSql, (error, results) => {
            var sql = "select address,ROUND(( count(*) / ( select count(*) from person )) * 100, 2) as rate from person group by address";
            db.query(sql, (err, percentage) => {
                var context = {
                    who : name,
                    login : login,
                    cls : cls,
                    boardtypes : results[0],
                    categories : results[1],
                    body : 'customeranal.ejs',
                    percentage : percentage
                };
                req.app.render('mainFrame', context, (err, html) => { res.end(html); });
            });
        });
    }
};
