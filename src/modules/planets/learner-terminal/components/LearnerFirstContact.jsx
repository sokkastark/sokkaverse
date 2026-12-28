import React from 'react';

import { planets } from '../../../../data/planets';
import { createLearnerTerminalPlanet } from '../../../universe/scene/planets/createLearnerTerminalPlanet';
import FirstContactShell from '../../shared/FirstContact/FirstContactShell';
import {
  LEARNER_FIRST_CONTACT_SCENES,
  learnerDecisionContent,
  learnerDimensionsContent,
  learnerFirstContactMeta,
  learnerIntroContent,
  learnerSecurityContent,
  learnerTransmissionContent,
} from '../data/content';

const LEARNER_PLANET = planets.find((p) => p.id === 'code') || {
  id: 'code',
  orbitSpeed: 0.17,
};

const LEARNER_CONTENT_MAP = {
  security: learnerSecurityContent,
  transmission: learnerTransmissionContent,
  intro: learnerIntroContent,
  dimensions: learnerDimensionsContent,
  decision: learnerDecisionContent,
};

const LearnerFirstContact = ({ onReturnToSokkaverse, onApplyForVisa }) => (
  <FirstContactShell
    theme="research"
    meta={learnerFirstContactMeta}
    scenes={LEARNER_FIRST_CONTACT_SCENES}
    contentMap={LEARNER_CONTENT_MAP}
    planetMeta={LEARNER_PLANET}
    createPlanet={createLearnerTerminalPlanet}
    planetPose={{ bodyY: -0.25, groupX: -0.32, rotSpeedScale: 0.16 }}
    nebulaPalette={{ primary: 'rgba(56, 189, 248, 0.34)', secondary: 'rgba(139, 92, 246, 0.18)' }}
    onReturnToSokkaverse={onReturnToSokkaverse}
    onApplyForVisa={onApplyForVisa}
  />
);

export default LearnerFirstContact;
