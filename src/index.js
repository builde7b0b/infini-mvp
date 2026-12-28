import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const CicdCostSimulatorPage = React.lazy(() => import('./pages/CicdCostSimulatorPage'));

// Minimal path switch (this branch has no router): /cicd-cost-simulator renders the simulator page.
const path = window.location.pathname.replace(/\/+$/, '');
const Page = path === '/cicd-cost-simulator'
  ? () => (
      <React.Suspense fallback={<div style={{ minHeight: '60vh' }} aria-busy="true" />}>
        <CicdCostSimulatorPage />
      </React.Suspense>
    )
  : App;

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
