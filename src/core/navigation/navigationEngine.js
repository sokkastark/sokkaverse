export const PLANET_ROUTE_MAP = Object.freeze({
  design: '/design',
  film: '/film',
  soul: '/soul',
  code: '/code',
  lab: '/lab',
});

export function getRouteForPlanet(planetId) {
  return PLANET_ROUTE_MAP[planetId] || null;
}

export function getPlanetIdFromPath(path) {
  const matchedEntry = Object.entries(PLANET_ROUTE_MAP).find(([, route]) => route === path);
  return matchedEntry ? matchedEntry[0] : null;
}

export function hasPlanetRoute(planetId) {
  return Boolean(getRouteForPlanet(planetId));
}

export function navigate(path, routerNavigate, updateState) {
  const currentPlanet = getPlanetIdFromPath(path);

  if (updateState && currentPlanet) {
    updateState({
      currentPlanet,
      lastVisitedPlanet: currentPlanet,
      systemMode: 'idle',
    });
  }

  routerNavigate(path);
}

export function navigateToPlanetRoute(routerNavigate, planetId, updateState) {
  const route = getRouteForPlanet(planetId);

  if (route) {
    navigate(route, routerNavigate, updateState);
  }

  return route;
}
