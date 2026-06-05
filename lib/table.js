var db = require('./db');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {

    tableManage : (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if(cls !== 'MNG') return res.redirect('/');
        db.query(menuSql, (error, results) => {
            var sql = "SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE table_schema = 'webdb2026'";
            db.query(sql, (err, tables) => {
                var context = {
                    who : name,
                    login : login,
                    cls : cls,
                    boardtypes : results[0],
                    categories : results[1],
                    body : 'tableManage.ejs',
                    tables : tables
                };
                req.app.render('mainFrame', context, (err, html) => { res.end(html); });
            });
        });
    },

    tableView : (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if(cls !== 'MNG') return res.redirect('/');
        var tableName = req.params.tableName;
        if(!/^[a-zA-Z0-9_]+$/.test(tableName)) return res.redirect('/table');
        db.query(menuSql, (error, results) => {
            var colSql = "SELECT * FROM information_schema.columns WHERE table_schema = 'webdb2026' AND table_name = ?";
            db.query(colSql, [tableName], (err, columns) => {
                var dataSql = 'SELECT * FROM `' + tableName + '`';
                db.query(dataSql, (err2, rows) => {
                    var context = {
                        who : name,
                        login : login,
                        cls : cls,
                        boardtypes : results[0],
                        categories : results[1],
                        body : 'tableView.ejs',
                        columns : columns,
                        rows : rows,
                        tableName : tableName
                    };
                    req.app.render('mainFrame', context, (err3, html) => { res.end(html); });
                });
            });
        });
    }
};
