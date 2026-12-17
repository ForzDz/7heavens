import { createRoot } from "react-dom/client";
import App from "./App.tsx";
// Polices auto-hébergées (variables : toutes les graisses dans un seul fichier par police).
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
