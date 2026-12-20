import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./styles/tokens.css";
import "./styles/global.css";
import { Hero } from "./components/Hero";
import { Sections } from "./components/Sections";
import { Cursor } from "./components/Cursor";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main>
      <Hero />
      <Sections />
    </main>
    <Cursor />
  </StrictMode>,
);
