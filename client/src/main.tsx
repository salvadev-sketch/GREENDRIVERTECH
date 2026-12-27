import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import "./landing.css";
import "./association.css";
import "./navbar.css";
import "./responsive.css";
import "./backgrounds.css";
import { CartProvider } from "./components/CartContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><BrowserRouter><CartProvider><App /></CartProvider></BrowserRouter></React.StrictMode>
);
