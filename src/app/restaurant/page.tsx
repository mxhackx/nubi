import type { Metadata } from "next";
import UniversPage from "@/components/UniversPage";
import { UNIVERS } from "@/lib/univers";

export const metadata: Metadata = {
  title: UNIVERS.restaurant.meta.title,
  description: UNIVERS.restaurant.meta.description,
};

export default function RestaurantPage() {
  return <UniversPage slug="restaurant" />;
}
