import type { ReactNode } from "react";
import { WhatsAppButton } from "./WhatsAppButton";
import { OrderStatusNotifier } from "./OrderStatusNotifier";

export function SiteLayout({ children }: { children: ReactNode }) {
 return (
 <>
 {children}
 <WhatsAppButton />
 <OrderStatusNotifier />
 </>
 );
}
