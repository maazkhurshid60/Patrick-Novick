import Splash from "./components/Splash";
import { personJsonLd } from "@/lib/personJsonLd";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Splash />
    </>
  );
}
