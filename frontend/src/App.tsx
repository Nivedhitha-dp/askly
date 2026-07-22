import { HashRouter, Route, Routes } from "react-router-dom";
import AppPage from "./pages/AppPage";
import Landing from "./pages/Landing";
import Product from "./pages/Product";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/product" element={<Product />} />
        <Route path="/app" element={<AppPage />} />
        <Route path="/app/:chatId" element={<AppPage />} />
      </Routes>
    </HashRouter>
  );
}
