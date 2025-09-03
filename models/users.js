const Sequalize = require("sequelize");
const sequelize = require("../util/database");
const Users = sequelize.define("users", {
  id: {
    type: Sequalize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: Sequalize.STRING,
  email: Sequalize.STRING,
});
module.exports = Users;
