import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { stdin as input, stdout as output } from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findMaterialByInput, findRegionByInput, listMaterialsForRegion } from "./catalog.js";
import { buildOrder, buildRetentionOffer, saveOrder, toOrderMaterial } from "./order.js";
import {
  formatMaterialsTable,
  formatOrderPreview,
  formatRegionList,
  formatRetentionOffer
} from "./ui.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(rootDir, "data", "catalog.json");
const ordersDir = path.join(rootDir, "orders");

async function main() {
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const prompt = createPrompt();

  try {
    console.log("Заявка на строительные материалы\n");

    const region = await askRegion(prompt, catalog);
    const materials = listMaterialsForRegion(catalog, region.id);

    console.log(`\nКаталог для региона: ${region.name}\n`);
    console.log(formatMaterialsTable(materials));

    const selectedMaterial = await askMaterial(prompt, materials);

    console.log("");
    console.log(formatOrderPreview(region, selectedMaterial));

    if (await askYesNo(prompt, "\nОформляем заявку? (y/n): ")) {
      const orderMaterial = toOrderMaterial(selectedMaterial, selectedMaterial.price);
      const order = buildOrder({
        region,
        material: orderMaterial,
        total: orderMaterial.price,
        source: "initial"
      });
      const filePath = await saveOrder(order, ordersDir);

      console.log(`\nЗаявка создана: ${filePath}`);
      return;
    }

    const offer = buildRetentionOffer(catalog, selectedMaterial, region);
    console.log("");
    console.log(formatRetentionOffer(offer));

    if (await askYesNo(prompt, "\nОформляем финальное предложение? (y/n): ")) {
      const order = buildOrder({
        region,
        material: offer.material,
        total: offer.total,
        source: "retention",
        offer
      });
      const filePath = await saveOrder(order, ordersDir);

      console.log(`\nЗаявка создана: ${filePath}`);
      return;
    }

    console.log("\nЗаявка не создана.");
  } finally {
    prompt.close();
  }
}

function createPrompt() {
  const rl = createInterface({ input, output, terminal: input.isTTY });
  const lines = rl[Symbol.asyncIterator]();

  return {
    async question(label) {
      output.write(label);

      const next = await lines.next();
      if (next.done) {
        throw new Error("Input stream ended before an answer was provided.");
      }

      return next.value;
    },
    close() {
      rl.close();
    }
  };
}

async function askRegion(prompt, catalog) {
  while (true) {
    console.log("Выберите регион:");
    console.log(formatRegionList(catalog.regions));
    const answer = await prompt.question("Номер или код региона: ");
    const region = findRegionByInput(catalog, answer);

    if (region) {
      return region;
    }

    console.log("Некорректный регион. Введите номер из списка или код региона.\n");
  }
}

async function askMaterial(prompt, materials) {
  while (true) {
    const answer = await prompt.question("\nВыберите товар по номеру: ");
    const material = findMaterialByInput(materials, answer);

    if (material) {
      return material;
    }

    console.log("Некорректный товар. Введите номер товара из каталога.");
  }
}

async function askYesNo(prompt, question) {
  while (true) {
    const answer = (await prompt.question(question)).trim().toLocaleLowerCase("ru-RU");

    if (["y", "yes", "д", "да"].includes(answer)) {
      return true;
    }

    if (["n", "no", "н", "нет"].includes(answer)) {
      return false;
    }

    console.log("Введите y/n или да/нет.");
  }
}

main().catch((error) => {
  console.error(`Ошибка: ${error.message}`);
  process.exitCode = 1;
});
