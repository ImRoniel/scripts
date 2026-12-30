import {test,expect,vi} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import App from './App';
test('renders the application and reports unavailable API',async()=>{vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('offline')));render(<MemoryRouter><App /></MemoryRouter>);expect(screen.getByRole('heading',{level:1}).textContent).toContain('TorqueChain');expect(await screen.findByText('API is not reachable')).toBeTruthy();cleanup();vi.unstubAllGlobals();});
