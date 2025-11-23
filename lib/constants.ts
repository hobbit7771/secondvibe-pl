export const CATEGORIES = {
  men: {
    slug: "men",
    translations: {
      pl: "Męskie",
      uk: "Чоловіче",
      ru: "Мужское",
    },
    subcategories: [
      {
        slug: "jackets",
        translations: { pl: "Kurtki", uk: "Куртки", ru: "Куртки" },
        image: "/categories/men-jackets.jpg",
      },
      {
        slug: "pants",
        translations: { pl: "Spodnie", uk: "Штани", ru: "Штаны" },
        image: "/categories/men-pants.jpg",
      },
      {
        slug: "shirts",
        translations: { pl: "Koszule", uk: "Сорочки", ru: "Рубашки" },
        image: "/categories/men-shirts.jpg",
      },
      {
        slug: "shoes",
        translations: { pl: "Buty", uk: "Взуття", ru: "Обувь" },
        image: "/categories/men-shoes.jpg",
      },
      {
        slug: "accessories",
        translations: { pl: "Akcesoria", uk: "Аксесуари", ru: "Аксессуары" },
        image: "/categories/men-accessories.jpg",
      },
    ],
  },
  women: {
    slug: "women",
    translations: {
      pl: "Damskie",
      uk: "Жіноче",
      ru: "Женское",
    },
    subcategories: [
      {
        slug: "jackets",
        translations: { pl: "Kurtki", uk: "Куртки", ru: "Куртки" },
        image: "/categories/women-jackets.jpg",
      },
      {
        slug: "dresses",
        translations: { pl: "Sukienki", uk: "Сукні", ru: "Платья" },
        image: "/categories/women-dresses.jpg",
      },
      {
        slug: "pants",
        translations: { pl: "Spodnie", uk: "Штани", ru: "Штаны" },
        image: "/categories/women-pants.jpg",
      },
      {
        slug: "shoes",
        translations: { pl: "Buty", uk: "Взуття", ru: "Обувь" },
        image: "/categories/women-shoes.jpg",
      },
      {
        slug: "bags",
        translations: { pl: "Torebki", uk: "Сумки", ru: "Сумки" },
        image: "/categories/women-bags.jpg",
      },
    ],
  },
  kids: {
    slug: "kids",
    translations: {
      pl: "Dziecięce",
      uk: "Дитяче",
      ru: "Детское",
    },
    subcategories: [
      {
        slug: "jackets",
        translations: { pl: "Kurtki", uk: "Куртки", ru: "Куртки" },
        image: "/categories/kids-jackets.jpg",
      },
      {
        slug: "pants",
        translations: { pl: "Spodnie", uk: "Штани", ru: "Штаны" },
        image: "/categories/kids-pants.jpg",
      },
      {
        slug: "shoes",
        translations: { pl: "Buty", uk: "Взуття", ru: "Обувь" },
        image: "/categories/kids-shoes.jpg",
      },
      {
        slug: "toys",
        translations: { pl: "Zabawki", uk: "Іграшки", ru: "Игрушки" },
        image: "/categories/kids-toys.jpg",
      },
    ],
  },
} as const;

export const SIZES = {
  men: {
    clothing: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
    shoes: ["39", "40", "41", "42", "43", "44", "45", "46"],
  },
  women: {
    clothing: ["XS", "S", "M", "L", "XL", "XXL"],
    shoes: ["35", "36", "37", "38", "39", "40", "41"],
  },
  kids: {
    clothing: ["92", "98", "104", "110", "116", "122", "128", "134", "140", "146", "152"],
    shoes: ["20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36"],
  },
} as const;

export const CONDITIONS = ["new_with_tags", "excellent", "good", "fair"] as const;

export const SHIPPING_METHODS = {
  inpost_locker: {
    translations: {
      pl: "InPost Paczkomat",
      uk: "InPost Пакомат",
      ru: "InPost Пакомат",
    },
    price: 1399,
    estimatedDays: "1-2",
  },
  inpost_courier: {
    translations: {
      pl: "Kurier InPost",
      uk: "Кур'єр InPost",
      ru: "Курьер InPost",
    },
    price: 1699,
    estimatedDays: "1-2",
  },
  poczta: {
    translations: {
      pl: "Poczta Polska",
      uk: "Пошта Польща",
      ru: "Почта Польши",
    },
    price: 1299,
    estimatedDays: "3-5",
  },
  pickup: {
    translations: {
      pl: "Odbiór osobisty",
      uk: "Самовивіз",
      ru: "Самовывоз",
    },
    price: 0,
    estimatedDays: "0",
  },
} as const;

export const PRODUCT_STATUSES = ["available", "sold", "reserved", "draft"] as const;
export const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;
export const PAYMENT_METHODS = ["cash_on_delivery", "online"] as const;

export const SITE_NAME = "SecondVibe.pl" as const;
