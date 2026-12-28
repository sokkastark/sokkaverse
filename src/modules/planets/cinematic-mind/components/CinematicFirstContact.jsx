import React from 'react';

import { planets } from '../../../../data/planets';
import { createCinematicMindPlanet } from '../../../universe/scene/planets/createCinematicMindPlanet';
import FirstContactShell from '../../shared/FirstContact/FirstContactShell';
import {
  CINEMATIC_FIRST_CONTACT_SCENES,
  cinematicDecisionContent,
  cinematicDimensionsContent,
  cinematicFirstContactMeta,
  cinematicIntroContent,
  cinematicSecurityContent,
  cinematicTransmissionContent,
} from '../data/content';

const CINEMATIC_PLANET = planets.find((p) => p.id === 'film') || {
  id: 'film',
  orbitSpeed: 0.11,
};

const CINEMATIC_CONTENT_MAP = {
  security: cinematicSecurityContent,
  transmission: cinematicTransmissionContent,
  intro: cinematicIntroContent,
  dimensions: cinematicDimensionsContent,
  decision: cinematicDecisionContent,
};

const CinematicFirstContact = ({ onReturnToSokkaverse, onApplyForVisa }) => (
  <FirstContactShell
    theme="emerald"
    meta={cinematicFirstContactMeta}
    scenes={CINEMATIC_FIRST_CONTACT_SCENES}
    contentMap={CINEMATIC_CONTENT_MAP}
    planetMeta={CINEMATIC_PLANET}
    createPlanet={createCinematicMindPlanet}
    planetPose={{ bodyY: -0.22, groupX: 0.56, rotSpeedScale: 0.14 }}
    nebulaPalette={{ primary: 'rgba(16, 185, 129, 0.34)', secondary: 'rgba(45, 212, 191, 0.18)' }}
    onReturnToSokkaverse={onReturnToSokkaverse}
    onApplyForVisa={onApplyForVisa}
  />
);

export default CinematicFirstContact;
