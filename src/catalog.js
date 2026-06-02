export function getPrice(material, regionId) {
  const price = material.prices[regionId];

  if (typeof price !== "number") {
    throw new Error(`Price for region "${regionId}" is not configured for "${material.name}".`);
  }

  return price;
}

export function listMaterialsForRegion(catalog, regionId) {
  return catalog.materials.map((material) => ({
    ...material,
    price: getPrice(material, regionId)
  }));
}

export function findRegionByInput(catalog, input) {
  const value = normalize(input);

  if (!value) {
    return null;
  }

  const byNumber = Number(value);
  if (Number.isInteger(byNumber) && byNumber >= 1 && byNumber <= catalog.regions.length) {
    return catalog.regions[byNumber - 1];
  }

  return catalog.regions.find((region) => {
    return [region.id, region.code, region.name].some((candidate) => normalize(candidate) === value);
  }) ?? null;
}

export function findMaterialByInput(materials, input) {
  const value = normalize(input);

  if (!value) {
    return null;
  }

  const byNumber = Number(value);
  if (Number.isInteger(byNumber) && byNumber >= 1 && byNumber <= materials.length) {
    return materials[byNumber - 1];
  }

  return materials.find((material) => normalize(material.id) === value) ?? null;
}

export function getCheapestMaterialInCategory(catalog, category, regionId) {
  const candidates = catalog.materials.filter((material) => material.category === category);

  if (candidates.length === 0) {
    throw new Error(`Category "${category}" does not contain materials.`);
  }

  return candidates.reduce((cheapest, material) => {
    return getPrice(material, regionId) < getPrice(cheapest, regionId) ? material : cheapest;
  });
}

function normalize(value) {
  return String(value ?? "").trim().toLocaleLowerCase("ru-RU");
}
