import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { buildOrder, buildRetentionOffer } from "../src/order.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(rootDir, "data", "catalog.json"), "utf8"));
const spb = catalog.regions.find((region) => region.id === "spb");

describe("order", () => {
  it("offers cheaper alternative when selected material is not cheapest in category", () => {
    const selected = catalog.materials.find((material) => material.id === "insulation-rockwool-scandic-50");
    const offer = buildRetentionOffer(catalog, selected, spb);

    assert.equal(offer.type, "alternative");
    assert.equal(offer.material.id, "insulation-knauf-50");
    assert.equal(offer.total, 860);
    assert.equal(offer.saving, 215);
  });

  it("applies 5 percent discount when selected material is already cheapest", () => {
    const selected = catalog.materials.find((material) => material.id === "insulation-knauf-50");
    const offer = buildRetentionOffer(catalog, selected, spb);

    assert.equal(offer.type, "discount");
    assert.equal(offer.discountPercent, 5);
    assert.equal(offer.total, 817);
    assert.equal(offer.saving, 43);
  });

  it("treats selected material as cheapest when prices are tied", () => {
    const tiedCatalog = {
      regions: catalog.regions,
      materials: [
        {
          id: "tie-first",
          name: "Tie first",
          category: "Tie",
          prices: {
            spb: 100
          }
        },
        {
          id: "tie-second",
          name: "Tie second",
          category: "Tie",
          prices: {
            spb: 100
          }
        }
      ]
    };
    const selected = tiedCatalog.materials[1];
    const offer = buildRetentionOffer(tiedCatalog, selected, spb);

    assert.equal(offer.type, "discount");
    assert.equal(offer.material.id, "tie-second");
    assert.equal(offer.total, 95);
  });

  it("builds confirmed order payload", () => {
    const material = {
      id: "test",
      name: "Test material",
      category: "Test category",
      price: 100
    };
    const order = buildOrder({
      region: spb,
      material,
      total: material.price,
      source: "initial"
    });

    assert.equal(order.status, "confirmed");
    assert.equal(order.region.id, "spb");
    assert.equal(order.material.id, "test");
    assert.equal(order.total, 100);
  });
});
