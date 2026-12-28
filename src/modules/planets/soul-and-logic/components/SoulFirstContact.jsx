import React from 'react';

import { planets } from '../../../../data/planets';
import { createSoulAndLogicPlanet } from '../../../universe/scene/planets/createSoulAndLogicPlanet';
import FirstContactShell from '../../shared/FirstContact/FirstContactShell';
import {
  SOUL_FIRST_CONTACT_SCENES,
  soulDecisionContent,
  soulDimensionsContent,
  soulFirstContactMeta,
  soulIntroContent,
  soulSecurityContent,
  soulTransmissionContent,
} from '../data/content';

const SOUL_PLANET = planets.find((p) => p.id === 'soul') || {
  id: 'soul',
  orbitSpeed: 0.08,
};

const SOUL_CONTENT_MAP = {
  security: soulSecurityContent,
  transmission: soulTransmissionContent,
  intro: soulIntroContent,
  dimensions: soulDimensionsContent,
  decision: soulDecisionContent,
};

const SoulFirstContact = ({ onReturnToSokkaverse, onApplyForVisa }) => (
  <FirstContactShell
    theme="indigo"
    meta={soulFirstContactMeta}
    scenes={SOUL_FIRST_CONTACT_SCENES}
    contentMap={SOUL_CONTENT_MAP}
    planetMeta={SOUL_PLANET}
    createPlanet={createSoulAndLogicPlanet}
    planetPose={{ bodyY: -0.45, groupX: -0.42, rotSpeedScale: 0.16 }}
    nebulaPalette={{ primary: 'rgba(129, 140, 248, 0.34)', secondary: 'rgba(56, 189, 248, 0.16)' }}
    onReturnToSokkaverse={onReturnToSokkaverse}
    onApplyForVisa={onApplyForVisa}
  />
);

export default SoulFirstContact;
