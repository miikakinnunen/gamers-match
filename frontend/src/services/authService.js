import axiosInstance from './axiosInstance';
const URL = process.env.REACT_APP_BACK_END_URL;

// register a user
const register = async (email, password) => {
  try {
    const response = await axiosInstance.post(`${URL}/register`, { email, password }, { withCredentials: true });
    //return the response data on successful registration
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('Error response:', error.response);
      throw error.response.data;
    } else if (error.request) {
      console.error('Error request:', error.request);
      throw new Error('Network error');
    } else {  // Handle any other errors
      console.error('Error:', error.message);
      throw new Error('Unexpected error')
    }
  }
};

//log in a user
const login = async (email, password) => {
  try {
    const response = await axiosInstance.post(`${URL}/login`, { email, password }, { withCredentials: true });
    //save jwt token
    localStorage.setItem("token", JSON.stringify(response.data));
    // return the response data on successful login
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('Error response:', error.response);
      if (error.response.status === 401) {
        throw new Error('Invalid email or password. Please try again.');
      }
      throw error.response.data;
    } else if (error.request) {
      console.error('Error request:', error.request);
      throw new Error('Network error');
    } else {
      console.error('Error:', error.message);
      throw new Error('Unexpected error');
    }
  }
};

//log out a user
const logout = async () => {
  try {
    const response = await axiosInstance.post(`${URL}/logout`, {}, { withCredentials: true });
    //remove jwt token
    localStorage.removeItem("token");
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('Error response:', error.response.data);
      throw new Error(error.response.data.message || 'An error occurred');
    } else if (error.request) {
      console.error('Error request:', error.request);
      throw new Error('Network error');
    } else {
      console.error('Error:', error.message);
      throw new Error('Unexpected error');
    }
  }
};

const authService = {
  register,
  login,
  logout,
};

export default authService;