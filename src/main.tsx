import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,HashRouter} from 'react-router-dom';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import './style.css';
import App from './App';
import {ConfirmationProvider} from './Confirmation';
import {publicDemo} from './demoMode';
const Router=publicDemo?HashRouter:BrowserRouter;
createRoot(document.getElementById('root')!).render(<React.StrictMode><Router><ConfirmationProvider><App/></ConfirmationProvider></Router></React.StrictMode>);

// System Chinese fonts render immediately. Load the self-hosted Noto face after first paint.
const loadFonts=()=>{void import('./fonts').catch(()=>{/* system fonts remain usable */});};
if('requestIdleCallback' in window)window.requestIdleCallback(loadFonts,{timeout:2000});else globalThis.setTimeout(loadFonts,1200);
