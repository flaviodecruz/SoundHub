
// Import the Express framework to create the web server.
const express = require('express');

// Import the MySQL database connection.
const db = require('./db');

// Create an instance of the Express application.
const app = express();

// Define the port where the server will listen for requests.
const PORT = 3000;

// Configure EJS as the template engine.
app.set('view engine', 'ejs');

// Serve static files such as CSS, JavaScript and images.
app.use(express.static('public'));

// Route: display the homepage.
app.get('/', (req, res) => {
    res.render('index');
});

// Route: retrieve products from MySQL and display the catalogue.
app.get('/products', (req, res) => {

    // Execute an SQL query to retrieve all products.
    db.query('SELECT * FROM products', (error, results) => {

        // Return an error response if the database query fails.
        if (error) {
            console.error('Error retrieving products:', error.message);
            return res.status(500).send('Unable to load products.');
        }

        // Render the products page using the database results.
        res.render('products', { products: results });

    });

});

// Start the Express server and listen for incoming requests.
app.listen(PORT, () => {

    // Display a confirmation message when the server starts.
    console.log(`SoundHub is running at http://localhost:${PORT}`);

});
