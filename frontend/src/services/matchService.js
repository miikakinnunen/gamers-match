//get recommendations/matches (10 user ids)
import axiosInstance from "./axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

const getMatches = async (onlynearby) => {
  try {
    const response = await axiosInstance.get(`${URL}/recommendations`, { params: { nearby: onlynearby }, withCredentials: true });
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

const getAIMatches = async (onlynearby) => {
  try {
    const response = await axiosInstance.get(`${URL}/ai-recommendation`, { params: { nearby: onlynearby }, withCredentials: true });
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

const dismissMatch = async (senderId) => {
  try {
    const response = await axiosInstance.post(`${URL}/dismiss-recommendation`, { senderId }, { withCredentials: true });
    //return the response data on successful request sent
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('Error response:', error.response);
      throw error.response.data;
    } else if (error.request) {
      console.error('Error request:', error.request);
      throw new Error('Network error');
    } else {
      console.error('Error:', error.message);
      throw new Error('Unexpected error')
    }
  }
};

const matchService = {
  getMatches,
  getAIMatches,
  dismissMatch
};

export default matchService;