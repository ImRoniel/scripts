import {createRoot} from 'react-dom/client';
import App from './App';
import './style.css';
import {BrowserRouter} from 'react-router-dom';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
const queryClient = new QueryClient();
const root=document.getElementById('root');if(root)createRoot(root).render(<QueryClientProvider client={queryClient}><BrowserRouter><App /></BrowserRouter></QueryClientProvider>);
