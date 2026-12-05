import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { ContentProvider } from '@/context/ContentContext';
import { TransitionProvider } from '@/context/TransitionContext';
import App from '@/App';
import '@/styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ContentProvider>
        <AppProvider>
          <TransitionProvider>
            <App />
          </TransitionProvider>
        </AppProvider>
      </ContentProvider>
    </BrowserRouter>
  </StrictMode>
);
