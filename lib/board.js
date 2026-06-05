var db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {

    typeview : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        db.query(menuSql, (error, results)=>{
            var context = {
                who : name,
                login : login,
                cls : cls,
                boardtypes : results[0],
                categories : results[1],
                body : 'boardtype.ejs',
                btypes : results[0]
            };
            req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
        });
    },

    typecreate : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        db.query(menuSql, (error, results)=>{
            var context = {
                who : name,
                login : login,
                cls : cls,
                boardtypes : results[0],
                categories : results[1],
                body : 'boardtypeCU.ejs',
                mode : 'create',
                formAction : '/board/typecreate_process',
                data : {}
            };
            req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
        });
    },

    typecreate_process : (req,res)=>{
        var {cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        var sql = 'INSERT INTO boardtype (title, description, numPerPage, write_YN, re_YN) VALUES (?,?,?,?,?)';
        db.query(sql, [
            sanitizeHtml(post.title),
            sanitizeHtml(post.description),
            sanitizeHtml(post.numPerPage),
            sanitizeHtml(post.write_YN),
            sanitizeHtml(post.re_YN)
        ], (error)=>{
            res.redirect('/board/typeview');
        });
    },

    typeupdate : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        var sntzedTypeId = sanitizeHtml(req.params.typeId);
        var sql1 = 'select * from boardtype;';
        var sql2 = ' SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
        var sql3 = ` select * from boardtype where type_id = ${sntzedTypeId};`;
        db.query(sql1 + sql2 + sql3, (error, results)=>{
            var checkedY  = results[2][0].write_YN === 'Y' ? 'checked' : '';
            var checkedN  = results[2][0].write_YN === 'N' ? 'checked' : '';
            var recheckedY = results[2][0].re_YN === 'Y' ? 'checked' : '';
            var recheckedN = results[2][0].re_YN === 'N' ? 'checked' : '';
            var context = {
                who : name,
                login : login,
                cls : cls,
                boardtypes : results[0],
                categories : results[1],
                body : 'boardtypeCU.ejs',
                mode : 'update',
                formAction : '/board/typeupdate_process',
                data : results[2][0],
                checkedY : checkedY,
                checkedN : checkedN,
                recheckedY : recheckedY,
                recheckedN : recheckedN
            };
            req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
        });
    },

    typeupdate_process : (req,res)=>{
        var {cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        var sql = 'UPDATE boardtype SET title=?, description=?, numPerPage=?, write_YN=?, re_YN=? WHERE type_id=?';
        db.query(sql, [
            sanitizeHtml(post.title),
            sanitizeHtml(post.description),
            sanitizeHtml(post.numPerPage),
            sanitizeHtml(post.write_YN),
            sanitizeHtml(post.re_YN),
            post.type_id
        ], (error)=>{
            res.redirect('/board/typeview');
        });
    },

    typedelete_process : (req,res)=>{
        var {cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        var sntzedTypeId = sanitizeHtml(req.params.typeId);
        db.query('DELETE FROM boardtype WHERE type_id=?', [sntzedTypeId], (error)=>{
            res.redirect('/board/typeview');
        });
    },

    view : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        var sntzedTypeId = sanitizeHtml(req.params.typeId);
        var pNum = req.params.pNum;
        var sql1 = 'select * from boardtype;';
        var sql2 = ' SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
        var sql3 = ` select * from boardtype where type_id = ${sntzedTypeId};`;
        var sql4 = ` select count(*) as total from board where type_id = ${sntzedTypeId};`;
        db.query(sql1 + sql2 + sql3 + sql4, (error, results)=>{
            var numPerPage = results[2][0].numPerPage;
            var offs = (pNum-1)*numPerPage;
            var totalPages = Math.ceil(results[3][0].total / numPerPage);
            db.query(`select b.board_id, b.title, b.date, p.name, b.p_id
                    from board b inner join person p on b.loginid = p.loginid
                    where b.type_id = ?
                    ORDER BY CASE WHEN b.p_id = 0 THEN b.board_id ELSE b.p_id END DESC, b.board_id ASC
                    LIMIT ? OFFSET ?`,
                    [sntzedTypeId, numPerPage, offs], (err, boards)=>{
                var context = {
                    who : name,
                    login : login,
                    cls : cls,
                    boardtypes : results[0],
                    categories : results[1],
                    body : 'board.ejs',
                    boards : boards,
                    btname : results[2],
                    totalPages : totalPages,
                    pNum : parseInt(pNum),
                    sntzedTypeId : sntzedTypeId
                };
                req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
            });
        });
    },

    create : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        var sntzedTypeId = sanitizeHtml(req.params.typeId);
        var pNum = req.params.pNum;
        db.query(menuSql, (error, results)=>{
            var context = {
                who : name,
                login : login,
                cls : cls,
                boardtypes : results[0],
                categories : results[1],
                body : 'boardCRU.ejs',
                mode : 'create',
                formAction : '/board/create_process',
                data : {},
                typeId : sntzedTypeId,
                pNum : pNum,
                myLoginid : req.session.loginid || '',
                re_YN : 'N',
                hasReply : false
            };
            req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
        });
    },

    create_process : (req,res)=>{
        var post = req.body;
        var sql = "INSERT INTO board (type_id, loginid, password, title, content, date, p_id) VALUES (?,?,?,?,?,DATE_FORMAT(now(), '%Y.%m.%d : %H시 %i분 %s초'),0)";
        db.query(sql, [
            sanitizeHtml(post.typeId),
            req.session.loginid,
            sanitizeHtml(post.password || ''),
            sanitizeHtml(post.title),
            sanitizeHtml(post.content)
        ], (error)=>{
            res.redirect(`/board/view/${sanitizeHtml(post.typeId)}/1`);
        });
    },

    detail : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        var sntzedBoardId = sanitizeHtml(req.params.boardId);
        var sntzedTypeId  = sanitizeHtml(req.params.typeId);
        var re_YN = req.params.re_YN;
        var sql1 = 'select * from boardtype;';
        var sql2 = ' SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
        var sql3 = ` select b.*, p.name from board b inner join person p on b.loginid = p.loginid where b.board_id = ${sntzedBoardId};`;
        var sql4 = ` select count(*) as cnt from board where p_id = ${sntzedBoardId};`;
        db.query(sql1 + sql2 + sql3 + sql4, (error, results)=>{
            var hasReply = results[3] && results[3][0] ? results[3][0].cnt > 0 : false;
            var context = {
                who : name,
                login : login,
                cls : cls,
                boardtypes : results[0],
                categories : results[1],
                body : 'boardCRU.ejs',
                mode : 'detail',
                data : results[2][0],
                typeId : sntzedTypeId,
                pNum : '1',
                myLoginid : req.session.loginid || '',
                re_YN : re_YN,
                hasReply : hasReply
            };
            req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
        });
    },

    update : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        var sntzedBoardId = sanitizeHtml(req.params.boardId);
        var sntzedTypeId  = sanitizeHtml(req.params.typeId);
        var pNum = req.params.pNum;
        var sql1 = 'select * from boardtype;';
        var sql2 = ' SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';
        var sql3 = ` select b.*, p.name from board b inner join person p on b.loginid = p.loginid where b.board_id = ${sntzedBoardId};`;
        db.query(sql1 + sql2 + sql3, (error, results)=>{
            var context = {
                who : name,
                login : login,
                cls : cls,
                boardtypes : results[0],
                categories : results[1],
                body : 'boardCRU.ejs',
                mode : 'update',
                formAction : '/board/update_process',
                data : results[2][0],
                typeId : sntzedTypeId,
                pNum : pNum,
                myLoginid : req.session.loginid || '',
                re_YN : 'N',
                hasReply : false
            };
            req.app.render('mainFrame', context, (err,html)=>{ res.end(html); });
        });
    },

    update_process : (req,res)=>{
        var {cls} = util.authIsOwner(req,res);
        var post = req.body;
        var sntzedBoardId = sanitizeHtml(post.boardId);
        var sntzedTypeId  = sanitizeHtml(post.typeId);
        var sntzedpNum    = sanitizeHtml(post.pNum);

        if(cls === 'MNG'){
            db.query('UPDATE board SET title=?, content=? WHERE board_id=?',
            [sanitizeHtml(post.title), sanitizeHtml(post.content), sntzedBoardId],
            (error)=>{
                res.redirect(`/board/view/${sntzedTypeId}/${sntzedpNum}`);
            });
        } else {
            db.query('SELECT board_id FROM board WHERE board_id=? AND loginid=? AND password=?',
            [sntzedBoardId, req.session.loginid, post.password], (error, results)=>{
                if(results.length === 1){
                    db.query('UPDATE board SET title=?, content=? WHERE board_id=?',
                    [sanitizeHtml(post.title), sanitizeHtml(post.content), sntzedBoardId],
                    (error)=>{
                        res.redirect(`/board/view/${sntzedTypeId}/${sntzedpNum}`);
                    });
                } else {
                    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
                    res.end(`<script language=JavaScript type="text/javascript">alert("비밀번호가 일치하지 않습니다.")
<!--
setTimeout("location.href='http://localhost:3000/board/update/${sntzedBoardId}/${sntzedTypeId}/${sntzedpNum}/'", 1000)
//-->
</script>`);
                }
            });
        }
    },

    delete_process : (req,res)=>{
        var {cls} = util.authIsOwner(req,res);
        var sntzedBoardId = sanitizeHtml(req.params.boardId);
        var sntzedTypeId  = sanitizeHtml(req.params.typeId);
        var pNum = req.params.pNum;

        if(cls === 'MNG'){
            db.query('DELETE FROM board WHERE board_id=?', [sntzedBoardId], (error)=>{
                res.redirect(`/board/view/${sntzedTypeId}/${pNum}`);
            });
        } else {
            db.query('DELETE FROM board WHERE board_id=? AND loginid=?',
            [sntzedBoardId, req.session.loginid], (error)=>{
                res.redirect(`/board/view/${sntzedTypeId}/${pNum}`);
            });
        }
    },

    answer : (req,res)=>{
        var {name, login, cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        var sntzedBoardId = sanitizeHtml(req.params.boardId);
        var sntzedTypeId  = sanitizeHtml(req.params.typeId);
        db.query(menuSql, (error, results)=>{
            db.query('select count(*) as cnt from board where p_id = ?', [sntzedBoardId], (checkErr, checkResult)=>{
                if(checkResult[0].cnt > 0) return res.redirect(`/board/view/${sntzedTypeId}/1`);
                var sql = ` select b.*, p.name from board b inner join person p on b.loginid = p.loginid where b.board_id = ${sntzedBoardId};`;
                db.query(sql, (err, boards)=>{
                    var context = {
                        who : name,
                        login : login,
                        cls : cls,
                        boardtypes : results[0],
                        categories : results[1],
                        body : 'boardAnswer.ejs',
                        data : boards[0],
                        typeId : sntzedTypeId,
                        pNum : '1'
                    };
                    req.app.render('mainFrame', context, (err, html)=>{ res.end(html); });
                });
            });
        });
    },

    answer_process : (req,res)=>{
        var {cls} = util.authIsOwner(req,res);
        if(cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        var sntzedTypeId  = sanitizeHtml(post.typeId);
        var sntzedBoardId = sanitizeHtml(post.boardId);
        db.query('select count(*) as cnt from board where p_id = ?', [sntzedBoardId], (err, result)=>{
            if(result[0].cnt > 0) return res.redirect(`/board/view/${sntzedTypeId}/1`);
            var sntzedTitle   = sanitizeHtml(post.title);
            var sntzedContent = sanitizeHtml(post.content);
            var sql = "INSERT INTO board (type_id, loginid, password, title, content, date, p_id) VALUES (?,?,?,?,?,DATE_FORMAT(now(), '%Y.%m.%d : %H시 %i분 %s초'),?)";
            db.query(sql, [
                sntzedTypeId,
                req.session.loginid,
                '',
                '[답변] : ' + sntzedTitle,
                sntzedContent,
                sntzedBoardId
            ], (error)=>{
                res.redirect(`/board/view/${sntzedTypeId}/1`);
            });
        });
    }
};
