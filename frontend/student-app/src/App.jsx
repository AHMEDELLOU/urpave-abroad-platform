import { BrowserRouter as Router } from "react-router-dom";
import StudentRoutes from "./routes/StudentRoutes";
import ErrorBoundary from "./components/ErrorBoundary";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import "./App.css";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Toaster position="top-right" richColors />
          <StudentRoutes />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
