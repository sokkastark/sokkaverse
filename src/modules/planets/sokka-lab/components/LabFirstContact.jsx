import React from 'react';

import { planets } from '../../../../data/planets';
import { createSokkaLabPlanet } from '../../../universe/scene/planets/createSokkaLabPlanet';
import FirstContactShell from '../../shared/FirstContact/FirstContactShell';
import {
  LAB_FIRST_CONTACT_SCENES,
  labDecisionContent,
  labDimensionsContent,
  labFirstContactMeta,
  labIntroContent,
  labSecurityContent,
  labTransmissionContent,
} from '../data/content';

const LAB_PLANET = planets.find((p) => p.id === 'lab') || {
  id: 'lab',
  orbitSpeed: 0.15,
};

const LAB_CONTENT_MAP = {
  security: labSecurityContent,
  transmission: labTransmissionContent,
  intro: labIntroContent,
  dimensions: labDimensionsContent,
  decision: labDecisionContent,
};

const LabFirstContact = ({ onReturnToSokkaverse, onApplyForVisa }) => (
  <FirstContactShell
    theme="lab"
    meta={labFirstContactMeta}
    scenes={LAB_FIRST_CONTACT_SCENES}
    contentMap={LAB_CONTENT_MAP}
    planetMeta={LAB_PLANET}
    createPlanet={createSokkaLabPlanet}
    planetPose={{ bodyY: -0.2, groupX: -0.36, rotSpeedScale: 0.16 }}
    nebulaPalette={{ primary: 'rgba(34, 211, 238, 0.34)', secondary: 'rgba(245, 158, 11, 0.18)' }}
    onReturnToSokkaverse={onReturnToSokkaverse}
    onApplyForVisa={onApplyForVisa}
  />
);

export default LabFirstContact;
