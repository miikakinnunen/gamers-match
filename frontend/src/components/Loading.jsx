import React from "react";

const styles = `
  .ld-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background-color: #141414;
  }

  .ld-spinner {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 2px solid #2e2e2e;
    border-top-color: #e8c97e;
    animation: ld-spin 700ms linear infinite;
  }

  @keyframes ld-spin {
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .ld-spinner {
      animation: none;
      border-color: #e8c97e;
      opacity: 0.4;
    }
  }
`;

const Loading = () => {
  return (
    <>
      <style>{styles}</style>
      <div className="ld-container" role="status" aria-label="Loading">
        <div className="ld-spinner" aria-hidden="true" />
      </div>
    </>
  );
};

export default Loading;