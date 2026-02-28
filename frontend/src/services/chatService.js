import axiosInstance from "./axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

const getChats = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/get-chat-histories`, { withCredentials: true });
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
      console.error("Error: ", error.message);
      throw new Error("Unexpected error")
    }

  }
};

const sendMsg = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/chat`, { withCredentials: true });
    return response.data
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
      console.error("Error: ", error.message);
      throw new Error("Unexpected error")
    }

  }
}

//this was supposed to be used to get own id from backend but couldnt get it to work, for now not used in anything.
const meID = async () => {
  try {
    const response = await axiosInstance.get(`${URL}/my-id`, { withCredentials: true });
    return response.data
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
      console.error("Error: ", error.message);
      throw new Error("Unexpected error")
    }

  }
}

const markAsSeen = async (otherUserID) => {
  try {
    const response = await axiosInstance.post(`${URL}/mark-seen`, { otherUserID }, { withCredentials: true });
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

const loadOlderMessages = async (otherUserID, offset) => {
  try {
    const response = await axiosInstance.post(`${URL}/load-older-messages`, { otherUserID, offset }, { withCredentials: true });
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

const chatService = {
  getChats,
  sendMsg,
  meID,
  markAsSeen,
  loadOlderMessages,
};

export default chatService;