import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import ChatLMS from './ChatLMS'; // atau path kamu

const el = document.getElementById('app');
if (el) {
    createRoot(el).render(<ChatLMS />);
}
