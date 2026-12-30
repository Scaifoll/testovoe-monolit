# Materials CLI

[![Checks](https://github.com/Scaifoll/testovoe-monolit/actions/workflows/check.yml/badge.svg)](https://github.com/Scaifoll/testovoe-monolit/actions/workflows/check.yml)

A regional pricing exercise in Node.js. Decline an order to see a cheaper product in the same category or a 5% discount on the lowest-priced option.

[Catalog lookup](src/catalog.js) · [Offer logic](src/order.js) · [Tests](test)

Консольное приложение на Node.js для формирования заявки на строительные материалы с учетом региона, категории товара и логики удержания клиента.

## Что реализовано

- локальный каталог материалов в `data/catalog.json`;
- 3 региона: Санкт-Петербург, Москва, Краснодар;
- 12 товаров и 6 категорий;
- валидация выбора региона, товара и ответов `y/n`;
- создание JSON-файла заявки в папке `orders/` после подтверждения;
- логика удержания при отказе:
  - поиск самого дешевого товара в той же категории для выбранного региона;
  - предложение более дешевого аналога;
  - скидка 5%, если выбранный товар уже самый дешевый в категории;
- тесты бизнес-логики на `node:test`.

## Запуск

Требуется Node.js 20+.

```bash
npm start
```

## Проверка

```bash
npm test
```

## Пример сценария

1. Пользователь выбирает регион.
2. Приложение показывает каталог с ценами для региона.
3. Пользователь выбирает товар.
4. Приложение показывает предварительный заказ.
5. Если пользователь подтверждает заказ, создается JSON-файл.
6. Если пользователь отказывается, приложение предлагает более выгодное финальное предложение и при подтверждении сохраняет заявку.

## Формат заявки

Пример полей JSON:

```json
{
  "id": "REQ-20260602090000000-a1b2c3d4",
  "createdAt": "2026-06-02T09:00:00.000Z",
  "status": "confirmed",
  "source": "retention",
  "region": {
    "id": "spb",
    "code": "SPB",
    "name": "Санкт-Петербург"
  },
  "material": {
    "id": "insulation-knauf-50",
    "name": "Утеплитель Кнауф ТеплоКНАУФ 50 мм",
    "category": "Утеплитель",
    "price": 860
  },
  "total": 860,
  "currency": "RUB",
  "retentionOffer": {
    "type": "alternative",
    "title": "Более дешевый аналог"
  }
}
```
