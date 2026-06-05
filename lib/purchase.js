var db = require('./db');
var sanitizeHtml = require('sanitize-html');
var util = require('./util');

var menuSql = 'select * from boardtype; SELECT main_id, sub_id, MIN(main_name) as main_name, MIN(sub_name) as sub_name FROM code GROUP BY main_id, sub_id ORDER BY main_id, sub_id;';

module.exports = {

    // GET /purchase/detail/:prodId - 구매 상세 화면 (수량 입력)
    purchasedetail: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var prodId = req.params.prodId;
        var sql = menuSql + 'SELECT * FROM product WHERE prod_id=?;';
        db.query(sql, [prodId], (error, results) => {
            if (error) { console.error('purchasedetail error:', error); return res.redirect('/'); }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'purchaseDetail.ejs',
                product: results[2][0]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // POST /purchase/buy_process - 직접 구매 처리
    buy_process: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var post = req.body;
        var prodId = sanitizeHtml(post.prod_id);
        var qty = parseInt(post.qty) || 1;
        db.query('SELECT * FROM product WHERE prod_id=?', [prodId], (error, results) => {
            if (error || results.length === 0) return res.redirect('/');
            var product = results[0];
            var price = product.price;
            var total = price * qty;
            var point = Math.floor(price * 0.005);
            var sql = "INSERT INTO purchase (loginid, prod_id, date, price, point, qty, total, payYN, cancel) VALUES (?, ?, DATE_FORMAT(now(), '%Y.%m.%d : %H시 %i분 %s초'), ?, ?, ?, ?, 'N', 'N')";
            db.query(sql, [req.session.loginid, prodId, price, point, qty, total], (error) => {
                res.redirect('/purchase');
            });
        });
    },

    // GET /purchase - 구매 목록 조회 (고객 본인 것만)
    purchase: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var sql = menuSql +
                  `SELECT pu.*, p.name as prod_name, p.image
                   FROM purchase pu
                   LEFT JOIN product p ON pu.prod_id = p.prod_id
                   WHERE pu.loginid=?
                   ORDER BY pu.purchase_id DESC;`;
        db.query(sql, [req.session.loginid], (error, results) => {
            if (error) { console.error('purchase list error:', error); results = [[], [], []]; }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'purchase.ejs',
                purchases: results[2]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // GET /purchase/cancel/:purchaseId - 구매 취소 (cancel='Y' 로 업데이트)
    cancel: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var purchaseId = sanitizeHtml(req.params.purchaseId);
        db.query("UPDATE purchase SET cancel='Y' WHERE purchase_id=? AND loginid=?",
                 [purchaseId, req.session.loginid], (error) => {
            res.redirect('/purchase');
        });
    },

    // POST /purchase/cart_process - 장바구니 추가 (중복 체크)
    cart_process: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var prodId = sanitizeHtml(req.body.prod_id);
        db.query('SELECT * FROM cart WHERE loginid=? AND prod_id=?',
                 [req.session.loginid, prodId], (error, results) => {
            if (results.length > 0) {
                res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
                res.end(`<script>alert('장바구니에 이미 있는 제품입니다.'); location.href='/purchase/cart';</script>`);
            } else {
                var sql = "INSERT INTO cart (loginid, prod_id, date) VALUES (?, ?, DATE_FORMAT(now(), '%Y.%m.%d : %H시 %i분 %s초'))";
                db.query(sql, [req.session.loginid, prodId], (error) => {
                    res.redirect('/purchase/cart');
                });
            }
        });
    },

    // GET /purchase/cart - 장바구니 조회
    cart: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var sql = menuSql +
                  `SELECT c.*, p.name as prod_name, p.image, p.price
                   FROM cart c
                   LEFT JOIN product p ON c.prod_id = p.prod_id
                   WHERE c.loginid=?
                   ORDER BY c.cart_id DESC;`;
        db.query(sql, [req.session.loginid], (error, results) => {
            if (error) { console.error('cart error:', error); results = [[], [], []]; }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'cart.ejs',
                carts: results[2]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // POST /purchase/cartdelete_process - 선택한 장바구니 상품 삭제
    cartdelete_process: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var post = req.body;
        var checks = Array.isArray(post.check) ? post.check : (post.check ? [post.check] : []);
        if (checks.length === 0) {
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(`<script>alert('삭제할 상품을 선택해 주세요'); location.href='/purchase/cart';</script>`);
            return;
        }
        var placeholders = checks.map(() => '?').join(',');
        db.query(`DELETE FROM cart WHERE cart_id IN (${placeholders}) AND loginid=?`,
                 [...checks, req.session.loginid], (error) => {
            res.redirect('/purchase/cart');
        });
    },

    // POST /purchase/cartbuy_process - 선택한 장바구니 상품 결제 후 purchase 저장
    cartbuy_process: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'CST') return res.redirect('/');
        var post = req.body;
        var checks = Array.isArray(post.check) ? post.check : (post.check ? [post.check] : []);
        if (checks.length === 0) {
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(`<script>alert('구매할 상품을 선택해 주세요'); location.href='/purchase/cart';</script>`);
            return;
        }
        var placeholders = checks.map(() => '?').join(',');
        db.query(`SELECT c.*, p.price FROM cart c LEFT JOIN product p ON c.prod_id=p.prod_id WHERE c.cart_id IN (${placeholders}) AND c.loginid=?`,
                 [...checks, req.session.loginid], (error, carts) => {
            if (error || carts.length === 0) return res.redirect('/purchase/cart');
            var insertSql = "INSERT INTO purchase (loginid, prod_id, date, price, point, qty, total, payYN, cancel) VALUES (?, ?, DATE_FORMAT(now(), '%Y.%m.%d : %H시 %i분 %s초'), ?, ?, ?, ?, 'N', 'N')";
            var count = 0;
            carts.forEach((c) => {
                var qty = parseInt(post['qty_' + c.cart_id]) || 1;
                var price = c.price;
                var total = price * qty;
                var point = Math.floor(price * 0.005);
                db.query(insertSql, [req.session.loginid, c.prod_id, price, point, qty, total], (error) => {
                    count++;
                    if (count === carts.length) {
                        db.query(`DELETE FROM cart WHERE cart_id IN (${placeholders}) AND loginid=?`,
                                 [...checks, req.session.loginid], (error) => {
                            res.redirect('/purchase');
                        });
                    }
                });
            });
        });
    },

    // ===== 관리자 기능 =====

    // GET /cartview - 관리자: 전체 장바구니 조회
    cartview: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var sql = menuSql +
                  `SELECT c.*, pe.name as customer_name, pr.name as prod_name
                   FROM cart c
                   LEFT JOIN person pe ON c.loginid = pe.loginid
                   LEFT JOIN product pr ON c.prod_id = pr.prod_id
                   ORDER BY c.cart_id;`;
        db.query(sql, (error, results) => {
            if (error) { console.error('cartview error:', error); results = [[], [], []]; }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'cartView.ejs',
                carts: results[2]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // GET /cartupdate/:cartId - 관리자: 장바구니 수정 폼
    cartupdate: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var cartId = sanitizeHtml(req.params.cartId);
        var sql = menuSql +
                  `SELECT * FROM cart WHERE cart_id=?; ` +
                  `SELECT loginid, name FROM person WHERE class='CST'; ` +
                  `SELECT prod_id, name FROM product;`;
        db.query(sql, [cartId], (error, results) => {
            if (error) { console.error('cartupdate error:', error); return res.redirect('/cartview'); }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'cartU.ejs',
                cart: results[2][0],
                persons: results[3],
                products: results[4]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // POST /cartupdate_process - 관리자: 장바구니 수정 처리
    cartupdate_process: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        db.query('UPDATE cart SET loginid=?, prod_id=? WHERE cart_id=?',
                 [sanitizeHtml(post.loginid), post.prod_id, post.cart_id], (error) => {
            res.redirect('/cartview');
        });
    },

    // GET /cartdelete/:cartId - 관리자: 장바구니 삭제
    cartdelete: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var cartId = sanitizeHtml(req.params.cartId);
        db.query('DELETE FROM cart WHERE cart_id=?', [cartId], (error) => {
            res.redirect('/cartview');
        });
    },

    // GET /purchaseview - 관리자: 전체 구매 목록 조회
    purchaseview: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var sql = menuSql +
                  `SELECT pu.*, pe.name as customer_name, pr.name as prod_name
                   FROM purchase pu
                   LEFT JOIN person pe ON pu.loginid = pe.loginid
                   LEFT JOIN product pr ON pu.prod_id = pr.prod_id
                   ORDER BY pu.purchase_id;`;
        db.query(sql, (error, results) => {
            if (error) { console.error('purchaseview error:', error); results = [[], [], []]; }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'purchaseView.ejs',
                purchases: results[2]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // GET /purchaseupdate/:purchaseId - 관리자: 구매 수정 폼
    purchaseupdate: (req, res) => {
        var {name, login, cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var purchaseId = sanitizeHtml(req.params.purchaseId);
        var sql = menuSql +
                  `SELECT * FROM purchase WHERE purchase_id=?; ` +
                  `SELECT loginid, name FROM person WHERE class='CST'; ` +
                  `SELECT prod_id, name FROM product;`;
        db.query(sql, [purchaseId], (error, results) => {
            if (error) { console.error('purchaseupdate error:', error); return res.redirect('/purchaseview'); }
            var context = {
                who: name,
                login: login,
                cls: cls,
                boardtypes: results[0],
                categories: results[1],
                body: 'purchaseU.ejs',
                purchase: results[2][0],
                persons: results[3],
                products: results[4]
            };
            req.app.render('mainFrame', context, (err, html) => { res.end(html); });
        });
    },

    // POST /purchaseupdate_process - 관리자: 구매 수정 처리
    purchaseupdate_process: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var post = req.body;
        var sql = 'UPDATE purchase SET loginid=?, prod_id=?, price=?, point=?, qty=?, total=?, payYN=?, cancel=? WHERE purchase_id=?';
        db.query(sql, [
            sanitizeHtml(post.loginid),
            post.prod_id,
            parseInt(post.price),
            parseInt(post.point),
            parseInt(post.qty),
            parseInt(post.total),
            post.payYN,
            post.cancel,
            post.purchase_id
        ], (error) => {
            res.redirect('/purchaseview');
        });
    },

    // GET /purchasedelete/:purchaseId - 관리자: 구매 삭제
    purchasedelete: (req, res) => {
        var {cls} = util.authIsOwner(req, res);
        if (cls !== 'MNG') return res.redirect('/');
        var purchaseId = sanitizeHtml(req.params.purchaseId);
        db.query('DELETE FROM purchase WHERE purchase_id=?', [purchaseId], (error) => {
            res.redirect('/purchaseview');
        });
    }
};
