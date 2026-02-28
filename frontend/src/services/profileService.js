//get user's own profile data from backend
import axiosInstance from "./axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

const getProfile = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/profile`, { withCredentials: true });
    return response.data;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        throw new Error("Unauthorized");
      }
      throw error.response.data;
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error("Network error");
    } else {
      console.error("Error:", error.message);
      throw new Error("Unexpected error");
    }
  }
};

const profileService = {
  getProfile
};

export default profileService;