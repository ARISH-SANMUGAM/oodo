const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: console.log
});

async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection successful!');

        // Try to create database if it doesn't exist
        await sequelize.query('CREATE DATABASE IF NOT EXISTS odoo_db');
        console.log('✅ Database check complete');

    } catch (error) {
        console.error('❌ Database connection failed:', error.message);

        // If database doesn't exist, try to create it
        if (error.message.includes('database') && error.message.includes('does not exist')) {
            console.log('Attempting to create database...');
            const { Sequelize: SeqAdmin } = require('sequelize');
            const adminSeq = new SeqAdmin('postgres', 'postgres', '1234', {
                host: 'localhost',
                dialect: 'postgres',
                logging: false
            });

            try {
                await adminSeq.query('CREATE DATABASE odoo_db');
                console.log('✅ Database created successfully');
            } catch (createError) {
                console.error('❌ Failed to create database:', createError.message);
            }
            await adminSeq.close();
        }
    } finally {
        await sequelize.close();
    }
}

testConnection();
