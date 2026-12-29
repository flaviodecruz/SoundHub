
 // Import the Express framework to create the web server.
const express = require('express');

// Import the MySQL database connection.
const db = require('./db');

// Import express-session to manage user login sessions.
const session = require('express-session');

// Import the custom product module.
const productModule = require('./modules/productModule');

// Create an instance of the Express application.
const app = express();

// Define the port where the server will listen for requests.
const PORT = 3000;


// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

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


// ==========================================
// HOMEPAGE ROUTE
// ==========================================

// Route: display the homepage.
app.get('/', (req, res) => {

    // Render the homepage template.
    res.render('index');

});


// ==========================================
// PRODUCTS ROUTES
// ==========================================

// Route: display all products using the custom product module.
app.get('/products', (req, res) => {

    // Retrieve all products from the database.
    productModule.getAllProducts((error, results) => {

        // Handle database errors.
        if (error) {
            console.error('Error retrieving products:', error.message);
            return res.status(500).send('Unable to load products.');
        }

        // Render the catalogue with the retrieved products.
        res.render('products', {
            products: results,
            user: req.session.user || null
        });

    });

});


// ==========================================
// LOGIN ROUTES
// ==========================================

// Route: display the login page.
app.get('/login', (req, res) => {

    // Redirect users who are already logged in.
    if (req.session.user) {
        return res.redirect('/products');
    }

    // Display the login form without an error message.
    res.render('login', {
        error: null
    });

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

    // Remove unnecessary spaces from the email address.
    const cleanEmail = email.trim();

    // Check whether the email address has a valid format.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
        return res.status(400).render('login', {
            error: 'Please enter a valid email address.'
        });
    }

    // Check the demo login credentials required by the assessment.
    if (cleanEmail === 'user@123.com' && password === 'pass') {

        // Store the logged-in user in the session.
        req.session.user = cleanEmail;

        // Redirect the user after a successful login.
        return res.redirect('/products');

    }

    // Display an error message when the credentials are incorrect.
    return res.status(401).render('login', {
        error: 'Incorrect email address or password.'
    });

});


// ==========================================
// LOGOUT ROUTE
// ==========================================

// Route: log out the current user.
app.get('/logout', (req, res) => {

    // Destroy the current login session.
    req.session.destroy((error) => {

        // Handle errors when destroying the session.
        if (error) {
            console.error('Logout error:', error.message);
            return res.status(500).send('Unable to log out.');
        }

        // Redirect the user to the homepage.
        res.redirect('/');

    });

});


// ==========================================
// PURCHASE ROUTES
// ==========================================

// Route: display the purchase confirmation page.
app.get('/purchase/:id', (req, res) => {

    // Check whether the user is logged in.
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Retrieve the selected product ID from the URL.
    const productId = req.params.id;

    // Retrieve the selected product using the custom module.
    productModule.getProductById(productId, (error, results) => {

        // Handle database errors.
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

    });

});



// Route: process and save the purchase.
app.post('/purchase/:id', (req, res) => {

    // Check whether the user is logged in.
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Retrieve the selected product ID and quantity.
    const productId = req.params.id;
    const quantity = Number(req.body.quantity);

    // Validate the submitted quantity.
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return res.status(400).send('Please enter a valid quantity between 1 and 99.');
    }

    // Retrieve the selected product using the custom module.
    productModule.getProductById(productId, (error, results) => {

        // Handle database lookup errors.
        if (error) {
            console.error('Product lookup error:', error.message);
            return res.status(500).send('Unable to process purchase.');
        }

        // Check whether the requested product exists.
        if (results.length === 0) {
            return res.status(404).send('Product not found.');
        }

        // Calculate the total cost using the database product price.
        const product = results[0];
        const totalCost = Number(product.price) * quantity;

        // Insert the purchase details into the database.
        db.query(
            'INSERT INTO purchases (user_email, product_id, quantity, total_cost) VALUES (?, ?, ?, ?)',
            [req.session.user, productId, quantity, totalCost],
            (insertError, result) => {

                // Handle errors when saving the purchase.
                if (insertError) {
                    console.error('Purchase error:', insertError.message);
                    return res.status(500).send('Purchase could not be completed.');
                }

                // Display the completed purchase details.
                res.render('purchase-success', {
                    purchaseId: result.insertId,
                    user: req.session.user,
                    product: product,
                    quantity: quantity,
                    totalCost: totalCost
                });

            }
        );

    });

});

// Handle requests for pages that do not exist.
app.use((req, res) => {

    // Render a custom 404 error page.
    res.status(404).render('error', {
        errorCode: 404,
        errorTitle: 'Page Not Found',
        errorMessage: 'The page you are looking for does not exist.'
    });

});


// ==========================================
// START THE EXPRESS SERVER
// ==========================================

// Start the server and listen for incoming requests.
app.listen(PORT, () => {

    // Display a confirmation message when the server starts.
    console.log(`SoundHub is running at http://localhost:${PORT}`);

});
