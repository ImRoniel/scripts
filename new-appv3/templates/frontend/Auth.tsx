import {useState} from 'react';
import {baseUrl} from '../api';

export function Auth() {
  const [message,setMessage]=useState('Sign in or create an account.');
  const [register,setRegister]=useState(false);
  return <section><h2>Account</h2><form onSubmit={async(event)=>{
    event.preventDefault();
    const values=new FormData(event.currentTarget);
    try {
      const csrf=await fetch(baseUrl+'@@PREFIX@@/auth/csrf',{credentials:'include'}).then(response=>response.json());
      const response=await fetch(baseUrl+'@@PREFIX@@/auth/'+(register?'register':'login'),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf.token},body:JSON.stringify({email:values.get('email'),password:values.get('password'),...(register?{fullName:values.get('fullName')||'New user'}:{})})});
      setMessage(response.ok?'Signed in.':`Request rejected (${response.status})`);
    } catch {setMessage('API is not reachable');}
  }}><label>Name<input name="fullName" autoComplete="name"/></label><label>Email<input name="email" type="email" required autoComplete="email"/></label><label>Password<input name="password" type="password" minLength={12} maxLength={72} required autoComplete={register?'new-password':'current-password'}/></label><button>{register?'Create account':'Sign in'}</button></form><button onClick={()=>setRegister(!register)}>{register?'Use existing account':'Register'}</button><button onClick={async()=>{
    try {const csrf=await fetch(baseUrl+'@@PREFIX@@/auth/csrf',{credentials:'include'}).then(response=>response.json());const response=await fetch(baseUrl+'@@PREFIX@@/auth/logout',{method:'POST',credentials:'include',headers:{'X-CSRF-Token':csrf.token}});setMessage(response.ok?'Signed out.':'Logout failed');} catch {setMessage('API is not reachable');}
  }}>Logout</button><p role="status">{message}</p></section>;
}
