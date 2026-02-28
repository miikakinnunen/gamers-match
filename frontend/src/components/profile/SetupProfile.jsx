import React, { useState, useEffect } from 'react';
import { useProfile } from "./ProfileContext";
import StepForm from "./StepForm";
import ProfileSummary from "./ProfileSummary";
import Loading from '../Loading';

const styles = `
  html, body, #root {
    margin: 0;
    padding: 0;
    min-height: 100%;
    background-color: #141414;
  }
  .pc-wrapper {
    background-color: #141414;
    min-height: 100vh;
  }
`;

const SetupProfile = () => {
  const { profile, loading, fetchProfile } = useProfile();

  useEffect(() => {
    if (!profile) {
      fetchProfile();
    }
  }, [loading, fetchProfile, profile]);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: profile.email ?? '',
    username: profile.username ?? '',
    city: profile.city ?? '',
    aboutme: profile.aboutme ?? '',
    local: profile.local ?? false,
    online: profile.online ?? false,
    interests: profile.interests ?? '',
    languages: profile.languages ?? '',
    radius: profile.radius ?? 0,
  });

  const nextStep = () => setStep((prevStep) => prevStep + 1);
  const prevStep = () => setStep((prevStep) => prevStep - 1);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleCitySelect = (city) => {
    setFormData((prevData) => ({ ...prevData, city }));
  };

  const stepsConfig = [
    {
      step: 1,
      desc: 'Profile basic information',
      fields: [
        { label: 'Email', name: 'email', type: 'email', required: true },
        { label: 'Username', name: 'username', type: 'text', required: true },
        { label: 'Your city/town', name: 'city', type: 'city', required: false },
      ],
    },
    {
      step: 2,
      desc: 'Introduce yourself to the community',
      fields: [
        { label: 'About Me', name: 'aboutme', type: 'textarea', required: true },
        { label: 'Languages (if multiple, separate with commas ( , )', name: 'languages', type: 'text', required: true },
      ],
    },
    {
      step: 3,
      desc: 'Tell us about your preferences',
      fields: [
        { label: 'Looking for local groups?', name: 'local', type: 'checkbox', required: false },
        { label: 'Interested in online gaming?', name: 'online', type: 'checkbox', required: false },
        { label: 'Maximum proximity radius (km)', name: 'radius', type: 'number', required: false },
        { label: 'Interests (if multiple, separate with commas ( , )', name: 'interests', type: 'text', required: true },
      ],
    },
  ];

  const TOTAL_STEPS = 4;

  const renderStep = () => {
    if (step === TOTAL_STEPS) {
      return (
        <ProfileSummary
          formData={formData}
          prevStep={prevStep}
          step={step}
        />
      );
    }
    const currentStepConfig = stepsConfig.find((s) => s.step === step);
    return (
      <StepForm
        formData={formData}
        fields={currentStepConfig.fields}
        handleInputChange={handleInputChange}
        handleCityChange={handleCitySelect}
        nextStep={nextStep}
        prevStep={step > 1 ? prevStep : null}
        desc={currentStepConfig.desc}
        step={step}               
        totalSteps={TOTAL_STEPS}  
      />
    );
  };


  if (loading || !profile) return <Loading />;

  return (
    <>
      <style>{styles}</style>
      <div className="pc-wrapper">
        {renderStep()}
      </div>
    </>
  );
};

export default SetupProfile;