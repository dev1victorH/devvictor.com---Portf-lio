import { Hero } from "../components/Hero";
import { Projects } from "../components/Projects";
import { About, Contact, Journey, Skills } from "../components/Sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <About />
      <Skills />
      <Journey />
      <Contact />
    </>
  );
}
