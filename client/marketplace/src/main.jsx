import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./redux/store.js";
import { configurarAxios } from "./redux/helpers.js";

// Registra el interceptor de axios: desde aca cualquier error llega a los
// thunks ya traducido a un mensaje para el usuario
configurarAxios();

// Arranque de la app. Provider le da el store de Redux a todos los componentes
// (sesion, carrito, productos, etc.), PersistGate espera a recuperar la sesion
// guardada antes de mostrar la app y BrowserRouter maneja las rutas
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PersistGate>
  </Provider>
);
