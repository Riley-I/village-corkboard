import type { Enums } from "@/types/database";

export type ListingType = Enums<"listing_type">;
export type ExchangeType = Enums<"exchange_type">;

export type Listing = {
  id: string;
  title: string;
  description: string;
  distance: number;
  type: ListingType;
  exchangeType: ExchangeType;
  priceCents?: number;
  willTradeFor?: string;
  vouchCount: number;
  isNewNeighbour?: boolean;
  emoji: string;
};

export const mockListings: Listing[] = [
  {
    id: "tomato-seedlings",
    title: "Tomato seedlings",
    description: "Started from saved seed and ready to plant out.",
    distance: 0.8,
    type: "offer",
    exchangeType: "open",
    priceCents: 400,
    willTradeFor: "herbs",
    vouchCount: 5,
    emoji: "🌱",
  },
  {
    id: "eggs",
    title: "Backyard eggs",
    description: "One dozen eggs from our very spoiled hens.",
    distance: 2.3,
    type: "offer",
    exchangeType: "trade",
    willTradeFor: "baking or firewood",
    vouchCount: 12,
    emoji: "🥚",
  },
  {
    id: "honey",
    title: "Local honey",
    description: "Looking for a small jar of local honey.",
    distance: 1.6,
    type: "wanted",
    exchangeType: "open",
    vouchCount: 3,
    emoji: "🍯",
  },
  {
    id: "tomatoes",
    title: "Garden tomatoes",
    description: "More tomatoes than we can eat. Mixed varieties.",
    distance: 3.1,
    type: "offer",
    exchangeType: "free",
    vouchCount: 0,
    isNewNeighbour: true,
    emoji: "🍅",
  },
  {
    id: "knitted-toques",
    title: "Hand-knit wool toques",
    description: "Warm, locally made and available in three colours.",
    distance: 1.2,
    type: "offer",
    exchangeType: "sale",
    priceCents: 3500,
    vouchCount: 8,
    emoji: "🧶",
  },
  {
    id: "garlic",
    title: "Fresh garlic",
    description: "Looking for a few locally grown garlic bulbs.",
    distance: 4.4,
    type: "wanted",
    exchangeType: "open",
    vouchCount: 1,
    emoji: "🧄",
  },
];
