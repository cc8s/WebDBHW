const express = require('express');
var db = require('./lib/db');
var session = require('express-session');
var MySQLStore = require('express-mysql-session')(session);

var options = {
    host: 'localhost',
    user: 'root',
    password: 'minmin123',
    database: 'webdb2026'
};

var sessionStore = new MySQLStore(options);
const app = express();

var rootRouter = require('./router/rootRouter');
var authRouter = require('./router/authRouter');
const codeRouter = require('./router/codeRouter');
const personRouter = require('./router/personRouter');
const productRouter = require('./router/productRouter');
const boardRouter = require('./router/boardRouter');
const purchaseRouter = require('./router/purchaseRouter');
const tableRouter = require('./router/tableRouter');
const analRouter = require('./router/analRouter');
var purchase = require('./lib/purchase');

app.set('views', __dirname + '/views');
app.set('view engine', 'ejs');

app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    store: sessionStore
}));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(__dirname + '/public'));

app.use('/', rootRouter);
app.use('/auth', authRouter);
app.use('/code', codeRouter);
app.use('/person', personRouter);
app.use('/product', productRouter);
app.use('/board', boardRouter);
app.use('/purchase', purchaseRouter);
app.use('/table', tableRouter);
app.use('/anal', analRouter);

// 관리자 cart/purchase RUD 라우트
app.get('/cartview', (req, res) => { purchase.cartview(req, res); });
app.get('/cartupdate/:cartId', (req, res) => { purchase.cartupdate(req, res); });
app.post('/cartupdate_process', (req, res) => { purchase.cartupdate_process(req, res); });
app.get('/cartdelete/:cartId', (req, res) => { purchase.cartdelete(req, res); });
app.get('/purchaseview', (req, res) => { purchase.purchaseview(req, res); });
app.get('/purchaseupdate/:purchaseId', (req, res) => { purchase.purchaseupdate(req, res); });
app.post('/purchaseupdate_process', (req, res) => { purchase.purchaseupdate_process(req, res); });
app.get('/purchasedelete/:purchaseId', (req, res) => { purchase.purchasedelete(req, res); });

app.get('/favicon.ico', (req,res)=>res.writeHead( 404 ));

app.listen(3000, function () {
    console.log('server running at http://localhost:3000');
});
