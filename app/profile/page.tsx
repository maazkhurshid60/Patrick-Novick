import type { Metadata } from "next";
import { personJsonLd } from "@/lib/personJsonLd";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import About from "../components/About";
import Services from "../components/Services";
import Specialties from "../components/Specialties";
import Stats from "../components/Stats";
import Metro from "../components/Metro";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "About Patrick Novick — Professional Recruiter",
  alternates: { canonical: "/profile" },
};

export default function Profile() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <Specialties />
        <Stats />
        <Metro />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
