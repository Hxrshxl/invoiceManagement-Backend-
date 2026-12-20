import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Flow from "./components/Flow";
import Rules from "./components/Rules";
import ApiDemo from "./components/ApiDemo";
import Status from "./components/Status";
import Quickstart from "./components/Quickstart";
import Endpoints from "./components/Endpoints";
import Cta from "./components/Cta";
import Footer from "./components/Footer";
import { useReveal } from "./hooks/useReveal";

export default function App() {
  useReveal();
  return (
    <>
      <div aria-hidden className="ledger-margin hidden md:block" />
      <Navbar />
      <main id="top">
        <Hero />
        <Flow />
        <Rules />
        <ApiDemo />
        <Status />
        <Quickstart />
        <Endpoints />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
