import React from 'react';
import { useNavigate } from 'react-router-dom';

import { learnerPageContent } from './LearnerData';

const LearnerPage = () => {
  const navigate = useNavigate();

  return (
    <div className="universe-page">
      <h1>{learnerPageContent.title}</h1>
      <p>{learnerPageContent.description}</p>
      <button onClick={() => navigate('/')}>{learnerPageContent.backLabel}</button>
    </div>
  );
};

export default LearnerPage;
