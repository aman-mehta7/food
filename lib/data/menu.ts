import type { FoodItem } from "@/lib/types";

export const menuItems: FoodItem[] = [
  {
    id: "cheese-burger",
    name: "Cheese Burger",
    description: "Seared beef patty, double aged cheddar, crisp lettuce, and ketchup glaze.",
    price: 10.5,
    category: "burgers",
    image: "/images/food/cheese-burger.jpg",
    featured: true,
  },
  {
    id: "smash-burger",
    name: "Smash Burger",
    description: "Double smash patty, cheddar, pickles, and house sauce.",
    price: 12.5,
    category: "burgers",
    image: "/images/food/smash-burger.jpg",
    featured: true,
  },
  {
    id: "double-burger",
    name: "Double Cheese Burger",
    description: "Two juicy patties, double sharp cheddar, grilled onions, and smoky sauce.",
    price: 14.5,
    category: "burgers",
    featured: true,
  },
  {
    id: "double-bacon",
    name: "Double Bacon Stack",
    description: "Double crispy-edge patties, smoked bacon, pickles, and tangy mustard.",
    price: 15.5,
    category: "burgers",
  },
  {
    id: "crispy-chicken",
    name: "Crispy Chicken Burger",
    description: "Buttermilk fried chicken, slaw, and hot honey.",
    price: 13.0,
    category: "burgers",
    image: "/images/food/crispy-chicken.jpg",
  },
  {
    id: "margherita",
    name: "Margherita Pizza",
    description: "San Marzano tomato, fresh mozzarella, and basil.",
    price: 14.5,
    category: "pizza",
    image: "/images/food/margherita.jpg",
    featured: true,
  },
  {
    id: "pepperoni",
    name: "Pepperoni Pizza",
    description: "Crisp pepperoni, mozzarella, and chili oil drizzle.",
    price: 15.5,
    category: "pizza",
    image: "/images/food/pepperoni.jpg",
  },
  {
    id: "grain-bowl",
    name: "Harvest Grain Bowl",
    description: "Farro, roasted vegetables, avocado, and tahini.",
    price: 13.5,
    category: "bowls",
    image: "/images/food/grain-bowl.jpg",
    featured: true,
  },
  {
    id: "spicy-tuna-bowl",
    name: "Spicy Tuna Bowl",
    description: "Sushi rice, tuna, cucumber, sesame, and spicy mayo.",
    price: 16.0,
    category: "bowls",
  },
  {
    id: "truffle-fries",
    name: "Truffle Fries",
    description: "Hand-cut fries, parmesan, and truffle salt.",
    price: 6.5,
    category: "sides",
    image: "/images/food/truffle-fries.jpg",
    featured: true,
  },
  {
    id: "garlic-knots",
    name: "Garlic Knots",
    description: "Soft knots brushed with garlic butter.",
    price: 5.5,
    category: "sides",
    image: "/images/food/garlic-knots.jpg",
  },
  {
    id: "citrus-soda",
    name: "Citrus Soda",
    description: "House sparkling citrus with mint.",
    price: 3.5,
    category: "drinks",
    image: "/images/food/citrus-soda.jpg",
  },
  {
    id: "iced-matcha",
    name: "Iced Matcha",
    description: "Ceremonial matcha over oat milk.",
    price: 5.0,
    category: "drinks",
    image: "/images/food/iced-matcha.jpg",
    featured: true,
  },
  {
    id: "molten-cookie",
    name: "Molten Cookie",
    description: "Warm chocolate cookie with sea salt.",
    price: 7.0,
    category: "desserts",
    image: "/images/food/molten-cookie.jpg",
    featured: true,
  },
  {
    id: "basque-cheesecake",
    name: "Basque Cheesecake",
    description: "Burnt top, creamy center, berry coulis.",
    price: 8.0,
    category: "desserts",
    image: "/images/food/basque-cheesecake.jpg",
  },
];

export function getFoodById(id: string): FoodItem | undefined {
  return menuItems.find((item) => item.id === id);
}

export function getFeaturedItems(): FoodItem[] {
  return menuItems.filter((item) => item.featured);
}

export function getItemsByCategory(category: FoodItem["category"]): FoodItem[] {
  return menuItems.filter((item) => item.category === category);
}
