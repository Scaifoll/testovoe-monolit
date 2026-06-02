export function formatMoney(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2
  }).format(value);
}

export function formatRegionList(regions) {
  return regions.map((region, index) => {
    return `${index + 1}. ${region.name} (${region.code})`;
  }).join("\n");
}

export function formatMaterialsTable(materials) {
  const rows = materials.map((material, index) => {
    return [
      String(index + 1).padStart(2, " "),
      material.name.padEnd(48, " "),
      material.category.padEnd(15, " "),
      formatMoney(material.price).padStart(12, " ")
    ].join(" | ");
  });

  return [
    " # | Товар                                            | Категория       | Цена",
    "---|--------------------------------------------------|-----------------|-------------",
    ...rows
  ].join("\n");
}

export function formatOrderPreview(region, material) {
  return [
    "Заказ:",
    `Регион: ${region.name}`,
    `Товар: ${material.name}`,
    `Категория: ${material.category}`,
    `Цена: ${formatMoney(material.price)}`
  ].join("\n");
}

export function formatRetentionOffer(offer) {
  if (offer.type === "alternative") {
    return [
      "Клиент отказался. Предлагаем удержание:",
      `Тип: ${offer.title}`,
      `Вместо: ${offer.originalMaterial.name} за ${formatMoney(offer.originalMaterial.price)}`,
      `Предложение: ${offer.material.name} за ${formatMoney(offer.total)}`,
      `Экономия: ${formatMoney(offer.saving)}`
    ].join("\n");
  }

  return [
    "Клиент отказался. Товар уже самый дешевый в группе.",
    `Тип: ${offer.title}`,
    `Товар: ${offer.material.name}`,
    `Цена со скидкой: ${formatMoney(offer.total)}`,
    `Экономия: ${formatMoney(offer.saving)}`
  ].join("\n");
}
