import type { MenuCategory, MenuItem } from "./types";

// Exact USD strings from management. Never derive one payment price from another.
function item(slug: string, name: string, cash: string, nonCash: string, featured = false): MenuItem {
  return { slug, name: { en: name }, prices: { cash, nonCash }, featured };
}

const mazaya = item("mazaya-hookah", "Mazaya Hookah", "24.99", "25.99");

export const happyHour = {
  item: mazaya,
  schedule: "Daily 6–8 PM",
  prices: { cash: "14.99", nonCash: "15.59" },
};

export const menuCategories: MenuCategory[] = [
  {
    slug: "burgers",
    name: { en: "Sandwiches & Burgers" },
    items: [
      item("classic-beef-burger", "Classic Beef Burger", "25.25", "26.26", true),
      item("crispy-chicken-burger", "Crispy Chicken Burger", "24.15", "25.12"),
    ],
  },
  {
    slug: "small-bites",
    name: { en: "Small Bites" },
    items: [
      item("fries", "Fries", "5.00", "5.20"),
      item("house-fries", "House Fries", "11.99", "12.47"),
      item("loaded-fries", "Loaded Fries", "16.99", "17.67"),
      item("mozzarella-sticks", "Mozzarella Sticks (4 pieces with marinara)", "15.99", "16.63"),
    ],
  },
  {
    slug: "italian",
    name: { en: "Italian" },
    items: [
      item("chicken-alfredo", "Chicken Alfredo", "28.55", "29.69", true),
      item("penne-arrabbiata", "Penne Arrabbiata", "23.99", "24.95"),
    ],
  },
  {
    slug: "salads",
    name: { en: "Salads" },
    items: [
      item("caesar-salad", "Caesar Salad", "19.75", "20.54"),
      item("greek-salad", "Greek Salad", "20.85", "21.68"),
    ],
  },
  {
    slug: "sharing-platters",
    name: { en: "Sharing Platters" },
    items: [
      item("watermelon-white-cheese", "Watermelon & White Cheese", "19.95", "20.75"),
    ],
  },
  {
    slug: "desserts",
    name: { en: "Desserts" },
    items: [
      item("brownie-ice-cream", "Brownie & Ice Cream", "13.95", "14.51"),
      item("tiramisu", "Tiramisu", "13.95", "14.51"),
      item("cheesecake", "Cheesecake", "12.95", "13.47"),
      item("chocolate-lava-cake", "Chocolate Lava Cake", "14.95", "15.55", true),
    ],
  },
  {
    slug: "fruit-blends",
    name: { en: "Fruit Blends" },
    items: [
      item("alkeif-mix-fruit-blend", "Alkeif Mix Fruit Blend", "7.99", "8.31"),
      item("mango-fruit-blend", "Mango Fruit Blend", "7.99", "8.31", true),
      item("pineapple-fruit-blend", "Pineapple Fruit Blend", "7.99", "8.31"),
      item("strawberry-banana-fruit-blend", "Strawberry Banana Fruit Blend", "7.99", "8.31"),
      item("strawberry-fruit-blend", "Strawberry Fruit Blend", "7.99", "8.31"),
    ],
  },
  {
    slug: "hot-coffee",
    name: { en: "Hot Coffee & More" },
    items: [
      item("americano", "Americano", "5.99", "6.23"),
      item("cafe-latte", "Café Latte", "5.99", "6.23"),
      item("cappuccino", "Cappuccino", "5.99", "6.23"),
      item("double-espresso", "Double Espresso", "6.99", "7.27"),
      item("espresso", "Espresso", "5.99", "6.23"),
      item("hot-tea", "Hot Tea", "5.99", "6.23"),
      item("mocha", "Mocha", "5.99", "6.23"),
    ],
  },
  {
    slug: "iced-coffee",
    name: { en: "Iced Coffee" },
    items: [
      item("caramel-iced-latte", "Caramel Iced Latte", "5.99", "6.23"),
      item("iced-americano", "Iced Americano", "5.99", "6.23"),
      item("iced-latte", "Iced Latte", "5.99", "6.23"),
      item("iced-mocha", "Iced Mocha", "5.99", "6.23"),
      item("vanilla-iced-latte", "Vanilla Iced Latte", "5.99", "6.23"),
    ],
  },
  {
    slug: "refreshers",
    name: { en: "Refreshers & Beverages" },
    items: [
      item("fresh-lemon-mint", "Fresh Lemon Mint", "6.99", "7.27"),
      item("fresh-lemonade", "Fresh Lemonade", "6.99", "7.27"),
      item("fiji-water", "Fiji Water", "3.99", "4.15"),
      item("red-bull", "Red Bull", "5.99", "6.23"),
      item("san-pellegrino", "San Pellegrino", "8.99", "9.35"),
      item("san-pellegrino-small", "San Pellegrino Small", "3.99", "4.15"),
      item("soft-drink", "Soft Drink", "3.99", "4.15"),
    ],
  },
  {
    slug: "hookah",
    name: { en: "Hookah" },
    items: [
      item("alkeif-mix-hookah", "Alkeif Mix Hookah", "39.99", "41.59"),
      mazaya,
      item("refill-head", "Refill Head", "8.99", "9.35"),
    ],
  },
];
