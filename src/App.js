import { Routes, Route } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import TaskPage from "./TaskPage";
import ProtectedRoute from "./ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <TaskPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
