export type ListingType = "offer" | "wanted";
export type ExchangeType = "free" | "trade" | "paid" | "open";

export type Listing = {
  id: string;
  title: string;
  description: string;
  distance: number;
  type: ListingType;
  exchangeType: ExchangeType;
  emoji: string;
};

export const mockListings: Listing[] = [
  {
    id: "raspberries",
    title: "Fresh raspberries",
    description: "Picked this morning. About two baskets available.",
    distance: 0.8,
    type: "offer",
    exchangeType: "free",
    emoji: "🫐",
  },
  {
    id: "eggs",
    title: "Backyard eggs",
    description: "One dozen eggs from our very spoiled hens.",
    distance: 2.3,
    type: "offer",
    exchangeType: "trade",
    emoji: "🥚",
  },
  {
    id: "honey",
    title: "Local honey",
    description: "Looking for a small jar of local honey.",
    distance: 1.6,
    type: "wanted",
    exchangeType: "open",
    emoji: "🍯",
  },
  {
    id: "tomatoes",
    title: "Garden tomatoes",
    description: "More tomatoes than we can eat. Mixed varieties.",
    distance: 3.1,
    type: "offer",
    exchangeType: "trade",
    emoji: "🍅",
  },
  {
    id: "sourdough",
    title: "Sourdough loaf",
    description: "Freshly baked this morning and ready to share.",
    distance: 1.2,
    type: "offer",
    exchangeType: "paid",
    emoji: "🍞",
  },
  {
    id: "garlic",
    title: "Fresh garlic",
    description: "Looking for a few locally grown garlic bulbs.",
    distance: 4.4,
    type: "wanted",
    exchangeType: "open",
    emoji: "🧄",
  },
];