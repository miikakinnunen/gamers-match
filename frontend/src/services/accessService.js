import axiosInstance from "./axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

//return true if user has permission to see the profile, otherwise 404 status code
const accessCheck = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/access-check`, { withCredentials: true });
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

const accessService = {
  accessCheck
};

export default accessService;