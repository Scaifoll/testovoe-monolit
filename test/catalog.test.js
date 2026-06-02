import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  findMaterialByInput,
  findRegionByInput,
  getCheapestMaterialInCategory,
  listMaterialsForRegion
} from "../src/catalog.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(rootDir, "data", "catalog.json"), "utf8"));

describe("catalog", () => {
  it("contains enough categories and materials for the task requirements", () => {
    const categories = new Set(catalog.materials.map((material) => material.category));

    assert.equal(catalog.materials.length >= 10, true);
    assert.equal(categories.size >= 5, true);
  });

  it("resolves region by number and code", () => {
    assert.equal(findRegionByInput(catalog, "1").id, "spb");
    assert.equal(findRegionByInput(catalog, "MSK").id, "msk");
  });

  it("returns materials with selected region price", () => {
    const materials = listMaterialsForRegion(catalog, "krd");
    const rockwool = findMaterialByInput(materials, "1");

    assert.equal(rockwool.price, 950);
  });

  it("finds cheapest material inside category for region", () => {
    const cheapest = getCheapestMaterialInCategory(catalog, "Утеплитель", "spb");

    assert.equal(cheapest.id, "insulation-knauf-50");
  });
});
