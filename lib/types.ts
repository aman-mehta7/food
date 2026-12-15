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

export type UserRole =
  | "customer"
  | "restaurant_owner"
  | "delivery_partner"
  | "admin";

export type AuthUser = {
  id: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  profileImageUrl?: string;
  role: UserRole;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};
