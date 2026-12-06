export type Category =
  | "burgers"
  | "pizza"
  | "bowls"
  | "sides"
  | "drinks"
  | "desserts";

export type FoodItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image?: string;
  featured?: boolean;
};

export type CartItem = {
  foodId: string;
  quantity: number;
};

export type CartLine = CartItem & {
  item: FoodItem;
  lineTotal: number;
};
