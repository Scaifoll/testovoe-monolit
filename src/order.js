import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { getCheapestMaterialInCategory, getPrice } from "./catalog.js";

const DISCOUNT_PERCENT = 5;

export function buildRetentionOffer(catalog, selectedMaterial, region) {
  const selectedPrice = getPrice(selectedMaterial, region.id);
  const cheapestMaterial = getCheapestMaterialInCategory(catalog, selectedMaterial.category, region.id);
  const cheapestPrice = getPrice(cheapestMaterial, region.id);

  if (selectedPrice > cheapestPrice) {
    return {
      type: "alternative",
      title: "Более дешевый аналог",
      region,
      originalMaterial: toOrderMaterial(selectedMaterial, selectedPrice),
      material: toOrderMaterial(cheapestMaterial, cheapestPrice),
      total: cheapestPrice,
      saving: selectedPrice - cheapestPrice
    };
  }

  const discountedPrice = roundMoney(selectedPrice * (1 - DISCOUNT_PERCENT / 100));

  return {
    type: "discount",
    title: `Скидка ${DISCOUNT_PERCENT}%`,
    region,
    originalMaterial: toOrderMaterial(selectedMaterial, selectedPrice),
    material: toOrderMaterial(selectedMaterial, discountedPrice),
    discountPercent: DISCOUNT_PERCENT,
    total: discountedPrice,
    saving: roundMoney(selectedPrice - discountedPrice)
  };
}

export function buildOrder({ region, material, total, source, offer = null }) {
  const createdAt = new Date().toISOString();
  const timestamp = createdAt.replace(/\D/g, "");

  return {
    id: `REQ-${timestamp}-${randomUUID().slice(0, 8)}`,
    createdAt,
    status: "confirmed",
    source,
    region: {
      id: region.id,
      code: region.code,
      name: region.name
    },
    material,
    total,
    currency: "RUB",
    retentionOffer: offer
  };
}

export async function saveOrder(order, outputDir) {
  await mkdir(outputDir, { recursive: true });

  const fileName = `${order.id.toLocaleLowerCase("en-US")}.json`;
  const filePath = path.join(outputDir, fileName);
  await writeFile(filePath, `${JSON.stringify(order, null, 2)}\n`, "utf8");

  return filePath;
}

export function toOrderMaterial(material, price) {
  return {
    id: material.id,
    name: material.name,
    category: material.category,
    price
  };
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
