// display the profile picture, change the profile picture on click
import React, { useRef } from 'react';

import profileSetupService from '../../services/profileSetupService';
import { useNavigate } from "react-router-dom";

const UploadProfilePictureButton = () => {
  const hiddenFileInput = useRef(null);
  const navigate = useNavigate();
  const handleClick = (e) => {
    hiddenFileInput.current.click();
  };
  const handlePicChange = async (e) => {
    e.preventDefault();
    try {
      await profileSetupService.uploadProfilePicture(e.target.files[0]);
      // refresh page
      navigate(0);
    } catch (error) {
      // Set error message
      alert('saving error');
    }
  }
  return (
    <>
      <button onClick={handleClick}>
        Upload new picture
      </button>
      <input
        type="file"
        accept="image/*"
        ref={hiddenFileInput}
        onChange={handlePicChange}
        hidden
      />
    </>
  )
}

export default UploadProfilePictureButton;