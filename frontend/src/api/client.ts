import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:8080/api'});
api.interceptors.request.use(config=>{const token=localStorage.getItem('amulkart_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config;});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401){localStorage.removeItem('amulkart_token');localStorage.removeItem('amulkart_user');window.dispatchEvent(new Event('amulkart:unauthorized'));}return Promise.reject(e);});
export const messageOf=(e:unknown)=>{if(axios.isAxiosError(e))return e.response?.data?.message||e.message;return 'Something went wrong. Please try again.'};
