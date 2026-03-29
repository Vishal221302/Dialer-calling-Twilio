import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import store from './redux/store';
import { CallProvider } from './context/CallContext';
import AppRoutes from './routes/AppRoutes';

// Inner component so it can use hooks inside the Provider
function AppCore() {
  const dispatch = useDispatch();

  return (
    <>
      <CallProvider>
        <AppRoutes />
      </CallProvider>
      {/* Global toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#f9fafb',
            borderRadius: '14px',
            border: '1px solid rgba(99,102,241,0.3)',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#f9fafb' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#f9fafb' } },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppCore />
      </BrowserRouter>
    </Provider>
  );
}
