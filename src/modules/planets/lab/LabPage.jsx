import React from 'react';
import { useNavigate } from 'react-router-dom';

import { labPageContent } from './LabData';

const LabPage = () => {
  const navigate = useNavigate();

  return (
    <div className="universe-page">
      <h1>{labPageContent.title}</h1>
      <p>{labPageContent.description}</p>
      <button onClick={() => navigate('/')}>{labPageContent.backLabel}</button>
    </div>
  );
};

export default LabPage;
