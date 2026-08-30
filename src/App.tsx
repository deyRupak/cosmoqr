import { useState } from "react";
import CosmoCanvas from "./components/CosmoCanvas";
import CreatePanel from "./components/CreatePanel";
import "./App.css";

const DEFAULT_QR_CONTENT =
  "https://example.com";

function App() {
  const [inputValue, setInputValue] =
    useState(DEFAULT_QR_CONTENT);

  const [qrContent, setQrContent] =
    useState(DEFAULT_QR_CONTENT);

  const [isGalaxy, setIsGalaxy] =
    useState(true);

  const handleInputChange = (
    value: string
  ) => {
    setInputValue(value);

    if (value.trim()) {
      setQrContent(value);
    } else {
      setIsGalaxy(true);
    }
  };

  return (
    <main className="app">
      <header className="header">
        <div className="logo">
          COSMOQR
        </div>
      </header>

      <section className="hero">
        <div className="create-controls">
          <CreatePanel
            value={inputValue}
            onChange={handleInputChange}
          />

          <button
            className="switch-button"
            disabled={!inputValue.trim()}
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

          <button
            className="share-button"
            type="button"
          >
            Share
          </button>
        </div>

        <p className="eyebrow">
          {isGalaxy
            ? "Every star was once a pixel"
            : "A QR code from another universe"}
        </p>

        <CosmoCanvas
          content={qrContent}
          isGalaxy={isGalaxy}
          isEmpty={!inputValue.trim()}
        />
      </section>
    </main>
  );
}

export default App;