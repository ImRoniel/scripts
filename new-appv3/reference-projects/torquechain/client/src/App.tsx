import {useEffect, useState} from 'react';
import {health} from './api';
import {Activity} from 'lucide-react';
import {Link, Routes, Route} from 'react-router-dom';
import {Button} from './components/ui/button';
import {Auth} from './components/Auth';
import {PerformanceChart} from './components/PerformanceChart';

export default function App(){const [status,setStatus]=useState('Checking API…');useEffect(()=>{void(async()=>setStatus(await health()))();},[]);return <main><header><h1><Activity aria-hidden="true" /> TorqueChain</h1><nav><Link to="/">Overview</Link><Link to="/auth">Account</Link><Link to="/about">About</Link></nav></header><p role="status">{status}</p><Routes><Route path="/" element={<section><h2>Workspace overview</h2><p>Synthetic demonstration only. Vehicle passport and capstone workflows remain planned development.</p><PerformanceChart /><Button onClick={()=>window.location.reload()}>Refresh</Button></section>}/><Route path="/auth" element={<Auth />}/><Route path="/about" element={<section><h2>About this project</h2><p>Generated development foundation.</p></section>}/><Route path="*" element={<p>Page not found</p>}/></Routes></main>;}
