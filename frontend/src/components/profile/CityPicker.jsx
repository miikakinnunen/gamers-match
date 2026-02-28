import React, { useEffect, useState } from "react";

  const styles = `
    .city-picker {
      position: relative;
      width: 100%;
    }

    .city-picker-input {
      background: #141414;
      border: 1px solid #2e2e2e;
      border-radius: 6px;
      color: #f0ece4;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.95rem;
      padding: 0.65rem 0.9rem;
      width: 100%;
      box-sizing: border-box;
      outline: none;
      transition: border-color 200ms ease, box-shadow 200ms ease;
    }

    .city-picker-input::placeholder {
      color: #7a7670;
      opacity: 0.6;
    }

    .city-picker-input:focus {
      border-color: #e8c97e;
      box-shadow: 0 0 0 3px rgba(232,201,126,0.12);
    }

    .city-picker-input:focus-visible {
      outline: 2px solid #e8c97e;
      outline-offset: 2px;
    }

    .city-autocomplete-list {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      background: #1e1e1e;
      border: 1px solid #2e2e2e;
      border-radius: 6px;
      max-height: 180px;
      overflow-y: auto;
      z-index: 1000;
      list-style: none;
      margin: 0;
      padding: 0.25rem 0;
      box-shadow: 0 8px 24px rgba(0,0,0,0.5);
    }

    .city-autocomplete-list::-webkit-scrollbar {
      width: 4px;
    }

    .city-autocomplete-list::-webkit-scrollbar-track {
      background: #1e1e1e;
    }

    .city-autocomplete-list::-webkit-scrollbar-thumb {
      background: #2e2e2e;
      border-radius: 999px;
    }

    .city-autocomplete-list li {
      padding: 0.6rem 0.9rem;
      cursor: pointer;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.92rem;
      color: #c8c4bc;
      transition: background 150ms ease, color 150ms ease;
    }

    .city-autocomplete-list li:hover,
    .city-autocomplete-list li:focus {
      background: rgba(232,201,126,0.08);
      color: #f0ece4;
      outline: none;
    }

    .city-autocomplete-list li:active {
      background: rgba(232,201,126,0.14);
    }

    @media (prefers-reduced-motion: reduce) {
      .city-picker-input,
      .city-autocomplete-list li {
        transition: none;
      }
    }
  `;
  
const CityPicker = ({ onCitySelect, defaultCity, id }) => {
  const [inputValue, setInputValue] = useState("");
  const [filteredCities, setFilteredCities] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    if (defaultCity) {
      setInputValue(defaultCity);
    }
  }, [defaultCity]);

  useEffect(() => {
    fetch("/fin_cities.json")
      .then((response) => response.json())
      .then((data) => setCities(data))
      .catch((error) => console.error('Error fetching city data:', error));
  }, []);

  const handleInputChange = (event) => {
    const value = event.target.value;
    setInputValue(value);
    onCitySelect(value);
    const filtered = cities.filter(city =>
      city.city.toLowerCase().startsWith(value.toLowerCase())
    );
    setFilteredCities(filtered);
  };

  const handleCitySelect = (cityName) => {
    setInputValue(cityName);
    setFilteredCities([]);
    onCitySelect(cityName);
  };

  const handleKeyDown = (e, cityName) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCitySelect(cityName);
    }
  };



  return (
    <>
      <style>{styles}</style>
      <div className="city-picker">
        <input
          id={id}
          className="city-picker-input"
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Type a city name"
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls="city-autocomplete-list"
          aria-expanded={filteredCities.length > 0}
          role="combobox"
        />
        {filteredCities.length > 0 && (
          <ul
            id="city-autocomplete-list"
            className="city-autocomplete-list"
            role="listbox"
            aria-label="City suggestions"
          >
            {filteredCities.map((city) => (
              <li
                key={city.city}
                role="option"
                tabIndex={0}
                onClick={() => handleCitySelect(city.city)}
                onKeyDown={(e) => handleKeyDown(e, city.city)}
                aria-selected={inputValue === city.city}
              >
                {city.city}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default CityPicker;