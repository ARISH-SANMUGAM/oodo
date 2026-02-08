require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    protocol: 'postgres',
    logging: false, // Set to console.log to see SQL queries
    dialectOptions: {
        // ssl: {
        //   require: true,
        //   rejectUnauthorized: false 
        // }
    }
});

module.exports = sequelize;
