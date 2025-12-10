// src/main.jsx (CSS import 제거)

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
// CSS import 제거 (index.html에서 로드)
// import '../public/css/style.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);