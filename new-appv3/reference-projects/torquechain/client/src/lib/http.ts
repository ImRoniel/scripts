import {baseUrl} from '../api';
export const apiClient = (path: string, options: RequestInit = {}) => fetch(baseUrl + path, {...options, credentials:'include'});
