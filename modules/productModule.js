
 // Import the MySQL database connection.
const db = require('../db');

// Retrieve all products from the database.
function getAllProducts(callback) {

    // Execute an SQL query to retrieve every product.
    db.query('SELECT * FROM products', (error, results) => {

        // Return the query results or the database error.
        callback(error, results);

    });

}

// Retrieve a single product using its ID.
function getProductById(productId, callback) {

    // Use a parameterised query to find the selected product.
    db.query(
        'SELECT * FROM products WHERE id = ?',
        [productId],
        (error, results) => {

            // Return the query results or the database error.
            callback(error, results);

        }
    );

}

// Export the functions so app.js can use this module.
module.exports = {
    getAllProducts,
    getProductById
};
