import React from 'react';
import ReactDOM from 'react-dom/client';
import Home from './pages/Home';
import '../css/custom.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';

// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Font Awesome
import '@fortawesome/fontawesome-free/css/all.min.css';

ReactDOM.createRoot(document.getElementById('app')).render(
    <React.StrictMode>
        <Home />
    </React.StrictMode>
);
