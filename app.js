const path = require("path");

const express = require("express");
const session = require("express-session");
const SequelizeStore = require("connect-session-sequelize")(session.Store);
const multer = require("multer");

const errorController = require("./controllers/error");
const sequelize = require("./util/database");
const Product = require("./models/product");
const Users = require("./models/users");
const Cart = require("./models/cart");
const CartItem = require("./models/cart-item");
const Order = require("./models/order");
const OrderItem = require("./models/order_item");

const app = express();

app.set("view engine", "ejs");
app.set("views", "views");

const sessionStore = new SequelizeStore({
  db: sequelize,
});
app.use(
  session({
    secret: "mySecret123", // used to sign the session ID cookie
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
  })
);
const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "images");
  },
  filename: (req, file, cb) => {
    cb(null, "/image" + "-" + Date.now() + file.originalname);
  },
});
const fileFilter = (req, file, cb) => {
  if (
    file.mimeType === "image/png" ||
    file.mimeType === "image/jpg" ||
    file.mimeType === "image/jpeg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};
const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const authRoutes = require("./routes/auth");

app.use(express.urlencoded({ extended: false }));
app.use(multer({ storage: fileStorage }).single("image"));
app.use(express.static(path.join(__dirname, "public")));
app.use("/images", express.static(path.join(__dirname, "images")));
app.use((req, res, next) => {
  Users.findByPk(1)
    .then((user) => {
      req.user = user;
      next();
    })
    .catch((err) => console.log(err));
});

app.use("/admin", adminRoutes);
app.use(shopRoutes);
app.use(authRoutes);

app.use(errorController.get404);
Product.belongsTo(Users, { constraints: true, onDelete: "CASCADE" });
Users.hasMany(Product);
Users.hasOne(Cart);
Cart.belongsTo(Users);
Cart.belongsToMany(Product, { through: CartItem });
Product.belongsToMany(Cart, { through: CartItem });
Order.belongsTo(Users);
Users.hasMany(Order);
Order.belongsToMany(Product, { through: OrderItem });
Product.belongsToMany(Order, { through: OrderItem });
sequelize
  .sync({ force: true })
  // .sync()
  .then((result) => {
    return Users.findByPk(1);
  })
  .then((user) => {
    if (!user) {
      return Users.create({ name: "abujar", email: "shaikh.abujar@gmail.com" });
    }
    return user;
  })
  .then((user) => {
    return user.createCart();
  })
  .then((user) => {
    app.listen(3000);
  })
  .catch((err) => {
    console.log(err);
  });
sessionStore.sync({ force: true });
