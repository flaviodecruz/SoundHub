
 // Import the MySQL2 package to connect Node.js to MySQL.
const mysql = require('mysql2');

// Create a connection to the SoundHub database.
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'G00438795'
});

// Connect to the MySQL database and report the connection status.
connection.connect((error) => {

    if (error) {
        console.error('Database connection failed:', error.message);
        return;
    }

    console.log('Connected to SoundHub database successfully.');

});

// Export the connection so other files can use it.
module.exports = connection;
