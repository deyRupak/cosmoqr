import { useState } from "react";
import CosmoCanvas from "./components/CosmoCanvas";
import "./App.css";

const QR_CONTENT =
  "https://example.com";

function App() {
  const [isGalaxy, setIsGalaxy] =
    useState(false);

  return (
    <main className="app">
      <header className="header">
        <div className="logo">
          COSMOQR
        </div>
      </header>

      <section className="hero">
        <p className="eyebrow">
          {isGalaxy
            ? "Every star was once a pixel"
            : "A QR code from another universe"}
        </p>

        <CosmoCanvas
          content={QR_CONTENT}
          isGalaxy={isGalaxy}
        />

        <button
          className="switch-button"
          onClick={() =>
            setIsGalaxy(
              (current) => !current
            )
          }
        >
          <span>
            {isGalaxy ? "▦" : "✦"}
          </span>

          {isGalaxy
            ? "Reveal QR"
            : "Explore Galaxy"}
        </button>
      </section>
    </main>
  );
}

export default App;