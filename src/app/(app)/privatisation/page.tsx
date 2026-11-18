import { permanentRedirect } from "next/navigation";

export default function PrivatisationPage() {
  permanentRedirect("/book?parcours=privatisation");
}
