const Sequelize = require("sequelize");

const sequelize = new Sequelize("node_project", "root", "Rws#123#", {
  dialect: "mysql",
  host: "localhost",
});

module.exports = sequelize;
