import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {prepareStartupFont} from './fontStartup';
import {BrowserRouter,HashRouter} from 'react-router-dom';
import './style.css';
import App from './App';
import {ConfirmationProvider} from './Confirmation';
import {publicDemo} from './demoMode';
const Router=publicDemo?HashRouter:BrowserRouter;
const mount=document.getElementById('root')!;
// Render once with layout intact, then reveal after the initial shell glyphs are ready.
mount.style.visibility='hidden';
document.documentElement.dataset.fontStatus='loading';
flushSync(()=>createRoot(mount).render(<React.StrictMode><Router><ConfirmationProvider><App/></ConfirmationProvider></Router></React.StrictMode>));
void prepareStartupFont(mount);
