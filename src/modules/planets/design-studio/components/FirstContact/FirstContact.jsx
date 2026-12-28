import React from 'react';

import { planets } from '../../../../../data/planets';
import { createDesignStudioPlanet } from '../../../../universe/scene/planets/createDesignStudioPlanet';
import FirstContactShell from '../../../shared/FirstContact/FirstContactShell';
import {
  accessDecisionContent,
  arrivalSceneContent,
  designFirstContactMeta,
  dimensionsSceneContent,
  FIRST_CONTACT_SCENES,
  securitySceneContent,
  transmissionSceneContent,
} from '../../data/content';

const DESIGN_PLANET = planets.find((p) => p.id === 'design') || {
  id: 'design',
  orbitSpeed: 0.14,
};

const DESIGN_CONTENT_MAP = {
  security: securitySceneContent,
  arrival: arrivalSceneContent,
  transmission: transmissionSceneContent,
  dimensions: dimensionsSceneContent,
  decision: accessDecisionContent,
};

const FirstContact = ({ onReturnToSokkaverse, onApplyForVisa }) => (
  <FirstContactShell
    theme="cyan"
    enable2DPixel
    meta={designFirstContactMeta}
    scenes={FIRST_CONTACT_SCENES}
    contentMap={DESIGN_CONTENT_MAP}
    planetMeta={DESIGN_PLANET}
    createPlanet={createDesignStudioPlanet}
    planetPose={{ bodyY: -0.35, groupX: 0.22, rotSpeedScale: 0.22 }}
    nebulaPalette={{ primary: 'rgba(139, 92, 246, 0.36)', secondary: 'rgba(56, 189, 248, 0.18)' }}
    onReturnToSokkaverse={onReturnToSokkaverse}
    onApplyForVisa={onApplyForVisa}
  />
);

export default FirstContact;
