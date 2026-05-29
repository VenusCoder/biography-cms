import axios from 'axios';

const request = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 15000,
});

request.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err)
);

export default request;
