import { Navigate } from "react-router-dom";

export default function  ProtectedRoute({ children }) {
  const user =  localStorage.getItem("user");
    console.log("ProtectedRoute user:", user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
