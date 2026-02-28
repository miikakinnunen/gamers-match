//handle connection request, accept, dismiss
import axiosInstance from "./axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

const getConnections = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/connections`, { withCredentials: true });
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

const getConnectionRequests = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/connection-requests`, { withCredentials: true });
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

//send connect request
const sendConnectionRequest = async (recipientId) => {
  try {
    const response = await axiosInstance.post(`${URL}/request-connection`, { recipientId }, { withCredentials: true });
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

const acceptConnectionRequest = async (recipientId) => {
  try {
    const response = await axiosInstance.post(`${URL}/accept-request`, { recipientId }, { withCredentials: true });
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

const dismissConnectionRequest = async (recipientId) => {
  try {
    const response = await axiosInstance.post(`${URL}/remove-request`, { recipientId }, { withCredentials: true });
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

const removeConnection = async (recipientId) => {
  try {
    const response = await axiosInstance.post(`${URL}/remove-connection`, { recipientId }, { withCredentials: true });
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
const connectionService = {
  getConnections,
  getConnectionRequests,
  sendConnectionRequest,
  acceptConnectionRequest,
  dismissConnectionRequest,
  removeConnection,
};

export default connectionService;