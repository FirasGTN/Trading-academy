import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#0a1328",
            color: "#f5f8ff",
            border: "1px solid rgba(112, 144, 198, 0.3)",
          },
          success: {
            iconTheme: {
              primary: "#22c55e",
              secondary: "#050a17",
            },
          },
        }}
      />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
