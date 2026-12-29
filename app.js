
// Import the Express framework to create the web server.
const express = require('express');

// Import the MySQL database connection.
const db = require('./db');

// Import express-session to manage user login sessions.
const session = require('express-session');

// Create an instance of the Express application.
const app = express();

// Define the port where the server will listen for requests.
const PORT = 3000;

// Configure EJS as the template engine.
app.set('view engine', 'ejs');

// Serve static files such as CSS, JavaScript and images.
app.use(express.static('public'));

// Parse data submitted through HTML forms.
app.use(express.urlencoded({ extended: true }));

// Configure sessions to keep users logged in.
app.use(session({
    secret: 'soundhub-training-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 60 * 60 * 1000
    }
}));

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
        res.render('products', {
            products: results,
            user: req.session.user || null
        });

    });

});

// Route: display the login page.
app.get('/login', (req, res) => {

    // Redirect users who are already logged in.
    if (req.session.user) {
        return res.redirect('/products');
    }

    // Display the login form without an error message.
    res.render('login', { error: null });

});

// Route: validate login details submitted by the user.
app.post('/login', (req, res) => {

    // Retrieve the email and password from the submitted form.
    const { email, password } = req.body;

    // Check whether the required fields have been completed.
    if (!email || !password || !email.trim() || !password.trim()) {
        return res.status(400).render('login', {
            error: 'Please complete all fields.'
        });
    }

    // Check whether the email address has a valid format.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        return res.status(400).render('login', {
            error: 'Please enter a valid email address.'
        });
    }

    // Check the demo login credentials required by the assessment.
    if (email === 'user@123.com' && password === 'pass') {

        // Store the logged-in user in the session.
        req.session.user = email;

        // Redirect the user after a successful login.
        return res.redirect('/products');

    }

    // Display an error message when the credentials are incorrect.
    res.status(401).render('login', {
        error: 'Incorrect email address or password.'
    });

});

// Route: log out the current user.
app.get('/logout', (req, res) => {

    // Destroy the current login session.
    req.session.destroy((error) => {

        // Return an error if the session could not be destroyed.
        if (error) {
            return res.status(500).send('Unable to log out.');
        }

        // Redirect the user to the homepage.
        res.redirect('/');
    });

});

// Route: display the purchase confirmation page.
app.get('/purchase/:id', (req, res) => {

    // Check whether the user is logged in.
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Retrieve the selected product ID from the URL.
    const productId = req.params.id;

    // Retrieve the selected product from the database.
    db.query(
        'SELECT * FROM products WHERE id = ?',
        [productId],
        (error, results) => {

            // Display an error if the database query fails.
            if (error) {
                console.error('Purchase lookup error:', error.message);
                return res.status(500).send('Unable to load product.');
            }

            // Check whether the requested product exists.
            if (results.length === 0) {
                return res.status(404).send('Product not found.');
            }

            // Display the purchase confirmation page.
            res.render('purchase', {
                product: results[0],
                user: req.session.user
            });

        }
    );

});

// Route: process and save the purchase.
app.post('/purchase/:id', (req, res) => {

    // Check whether the user is logged in.
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Retrieve the selected product ID.
    const productId = req.params.id;

    // Check whether the product exists before recording the purchase.
    db.query(
        'SELECT id FROM products WHERE id = ?',
        [productId],
        (error, results) => {

            // Handle database lookup errors.
            if (error) {
                console.error('Product lookup error:', error.message);
                return res.status(500).send('Unable to process purchase.');
            }

            // Prevent purchases of products that do not exist.
            if (results.length === 0) {
                return res.status(404).send('Product not found.');
            }

            // Insert the purchase into the database.
            db.query(
                'INSERT INTO purchases (user_email, product_id) VALUES (?, ?)',
                [req.session.user, productId],
                (insertError, result) => {

                    // Handle errors when saving the purchase.
                    if (insertError) {
                        console.error('Purchase error:', insertError.message);
                        return res.status(500).send('Purchase could not be completed.');
                    }

                    // Display the completed purchase page.
                    res.render('purchase-success', {
                        purchaseId: result.insertId,
                        user: req.session.user
                    });

                }
            );

        }
    );

});

// Start the Express server and listen for incoming requests.
app.listen(PORT, () => {

    // Display a confirmation message when the server starts.
    console.log(`SoundHub is running at http://localhost:${PORT}`);

});
