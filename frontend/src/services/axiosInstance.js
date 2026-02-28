import axios from 'axios';

const URL = process.env.REACT_APP_BACK_END_URL;

// Create an Axios instance with default configurations
const axiosInstance = axios.create({
  // Base URL for API requests
  baseURL: URL,
  // Include credentials (cookies) with requests
  withCredentials: true,
});

// Add a response interceptor to handle errors globally
axiosInstance.interceptors.response.use(
  // Return the response directly if successful
  response => response,
  error => {
    // get the jwt token from local storage
    const token = localStorage.getItem('token');
    if (error.response && error.response.status === 401 && token) {
      // trigger a custom event for 401 errors only if the user is already authenticated
      window.dispatchEvent(new CustomEvent('unauthorized'));
    }
    return Promise.reject(error);  // Reject the promise with the error object
  }
);

export default axiosInstance;