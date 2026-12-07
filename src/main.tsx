import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/spirit-theme.css";
import { ItonamiOsdkRoot } from "./components/ItonamiOsdkRoot";
import { SpiritApp } from "./components/SpiritApp";
import { createSpiritOsdkClient } from "./lib/spirit-osdk-client";

const bundle = createSpiritOsdkClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ItonamiOsdkRoot client={bundle.client}>
      <SpiritApp bundle={bundle} />
    </ItonamiOsdkRoot>
  </StrictMode>,
);
