//handle profile update 
import axiosInstance from "./axiosInstance";
const URL = process.env.REACT_APP_BACK_END_URL;

//update the entire profile object
const setupProfile = async (profile) => {
  try {
    const response = await axiosInstance.post(`${URL}/update-profile`, profile, { withCredentials: true });
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("Error updating profile:", error.response);
      throw error.response.data;
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error("Network error");
    } else {
      console.error('Error:', error.message);
      throw new Error("Unexpected error");
    }
  }
};

//upload the profile picture and return the file URL
const uploadProfilePicture = async (file) => {
  try {
    const formData = new FormData();
    // Append the file to the FormData object
    formData.append('file', file);
    const response = await axiosInstance.post(`${URL}/update-profile-pic`, formData, { withCredentials: true });
    return response.data.url;
  } catch (error) {
    if (error.response) {
      console.error("Error uploading profile picture:", error.response);
      throw error.response.data;
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error('Network error');
    } else {
      console.error('Error:', error.message);
      throw new Error("Unexpected error");
    }
  }
};

//remove profile picture (set it to the placeholder avatar)
const removeProfilePicture = async () => {
  try {
    // Append the file to the FormData object
    const response = await axiosInstance.post(`${URL}/remove-profile-pic`, { withCredentials: true });
    return response.data.url;
  } catch (error) {
    if (error.response) {
      console.error("Error removing profile picture:", error.response);
      throw error.response.data;
    } else if (error.request) {
      console.error("Error request:", error.request);
      throw new Error('Network error');
    } else {
      console.error('Error:', error.message);
      throw new Error("Unexpected error");
    }
  }
};

const profileSetupService = {
  setupProfile,
  uploadProfilePicture,
  removeProfilePicture
};

export default profileSetupService;