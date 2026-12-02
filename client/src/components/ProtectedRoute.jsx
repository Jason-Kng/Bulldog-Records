import { jwtDecode } from "jwt-decode";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ isAuth, Component, allowedUsers, children }) {
  const token = localStorage.getItem("accessToken");

  if (isAuth === null) {
    return null;
  }

  if (!isAuth || !token) {
    return <Navigate to='/' replace />
  }

  let decoded;
  try {
    decoded = jwtDecode(token);
  } catch {
    return <Navigate to='/' replace />
  }

  // Check the current time whenever a protected page renders.
  // eslint-disable-next-line react-hooks/purity
  const expired = !decoded.exp || decoded.exp * 1000 <= Date.now();
  if (expired || !allowedUsers.includes(decoded.userType)) {
    return <Navigate to='/' replace />
  }

  return Component ? <Component /> : children;
}

export default ProtectedRoute;
