<script setup@@LANG@@>
import {ref} from 'vue';
import {baseUrl} from '../api';
const email=ref('');const password=ref('');const fullName=ref('');
const register=ref(false);const message=ref('Sign in or create an account.');
async function submit(){
  try{
    const csrf=await fetch(baseUrl+'@@PREFIX@@/auth/csrf',{credentials:'include'}).then(response=>response.json());
    const response=await fetch(baseUrl+'@@PREFIX@@/auth/'+(register.value?'register':'login'),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf.token},body:JSON.stringify({email:email.value,password:password.value,...(register.value?{fullName:fullName.value||'New user'}:{})})});
    message.value=response.ok?'Signed in.':`Request rejected (${response.status})`;
  }catch{message.value='API is not reachable';}
}
async function logout(){
  try{
    const csrf=await fetch(baseUrl+'@@PREFIX@@/auth/csrf',{credentials:'include'}).then(response=>response.json());
    const response=await fetch(baseUrl+'@@PREFIX@@/auth/logout',{method:'POST',credentials:'include',headers:{'X-CSRF-Token':csrf.token}});
    message.value=response.ok?'Signed out.':'Logout failed';
  }catch{message.value='API is not reachable';}
}
</script>
<template><section><h2>Account</h2><form @submit.prevent="submit"><label>Name<input v-model="fullName" autocomplete="name"></label><label>Email<input v-model="email" type="email" required autocomplete="email"></label><label>Password<input v-model="password" type="password" minlength="12" maxlength="72" required :autocomplete="register?'new-password':'current-password'"></label><button>{{register?'Create account':'Sign in'}}</button></form><button @click="register=!register">{{register?'Use existing account':'Register'}}</button><button @click="logout">Logout</button><p role="status">{{message}}</p></section></template>
