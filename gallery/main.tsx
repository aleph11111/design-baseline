import * as React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Gallery } from "./Gallery";
import clinicBrand from "./clinic-brand.css?inline";
import "./styles.css";

/** `?brand=clinic` in the hash shows any demo in a project's own brand stylesheet. */
function Brand(): React.ReactElement | null {
  return useLocation().search.includes("brand=clinic") ? <style>{clinicBrand}</style> : null;
}

const root = document.getElementById("root");
if (!root) throw new Error("gallery: #root not found");

createRoot(root).render(
  <React.StrictMode>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <HashRouter>
        <Brand />
        <Gallery />
      </HashRouter>
    </ThemeProvider>
  </React.StrictMode>,
);
