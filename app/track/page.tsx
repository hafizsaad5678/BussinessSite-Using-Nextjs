import { TrackClient } from "@/components/site/TrackClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Order Asif Brothers",
};

export default function TrackPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const initialOrder =
    typeof searchParams.order === "string" ? searchParams.order : "";

  return <TrackClient initialOrder={initialOrder} />;
}
