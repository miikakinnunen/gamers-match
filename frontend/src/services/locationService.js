//handle location request
import axiosInstance from "./axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

const cityDataUrl = `${process.env.PUBLIC_URL}/fin_cities.json`;

const fetchCities = async () => {
  try {
    const response = await fetch(cityDataUrl);
    if (!response.ok) throw new Error('Failed to fetch city data');
    const cities = await response.json();
    return cities;
  } catch (error) {
    console.error('Error fetching cities:', error);
    throw error;
  }
};

const sendLocation = async (location) => {
    try {
        const response = await axiosInstance.post(`${URL}/update-location`, location, { withCredentials: true });
        return response.data;
    }catch (error) {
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

const sendCityLocation = async (cityname) => {
  try{
    const cities = await fetchCities();
    const selectedCity = cities.find(city => city.city === cityname);
    if (selectedCity) {
      const location = {
        latitude: parseFloat(selectedCity.lat),
        longitude: parseFloat(selectedCity.lng)
      };
      await locationService.sendLocation(location);
    }
  }catch (error) {
    console.error('Error sending city location:', error);
    alert('There was an error sending city location.');
  }
};

const locationService = {
    sendLocation,
    sendCityLocation
};

export default locationService;