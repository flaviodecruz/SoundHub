// Import the Express framework to create the web server.
const express = require('express');

// Create an instance of the Express application.
const app = express();

// Define the port where the server will listen for requests.
const PORT = 3000;

// Configure EJS as the template engine.
app.set('view engine', 'ejs');

// Serve static files such as CSS, JavaScript and images.
app.use(express.static('public'));

// Route: display the homepage when the user visits the root URL.
app.get('/', (req, res) => {

    // Render the index.ejs template and send it to the browser.
    res.render('index');

});
// Start the Express server and listen for incoming requests.
app.listen(PORT, () => {

    // Display a confirmation message when the server starts.
    console.log(`SoundHub is running at http://localhost:${PORT}`);

});