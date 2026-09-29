import { Footer, Header } from "@/components/restaurant-ui";
import { Grain } from "@/components/nubi-ui";

export default function AppLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <div className="flex min-h-screen flex-col bg-noir text-ivoire">
      <Grain />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
