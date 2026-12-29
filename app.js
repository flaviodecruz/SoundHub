
 // Import the Express framework.
const express = require('express');

// Create the Express application.
const app = express();

// Define the server port.
const PORT = 3000;

// Configure EJS as the template engine.
app.set('view engine', 'ejs');

// Serve static files from the public folder.
app.use(express.static('public'));

// Route: display the SoundHub home page.
app.get('/', (req, res) => {
    res.render('index');
});

// Start the server and listen for requests.
app.listen(PORT, () => {
    console.log(`SoundHub is running at http://localhost:${PORT}`);
});
