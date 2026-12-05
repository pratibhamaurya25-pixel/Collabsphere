
import { createContext, useContext } from "react";

const AuthContext = createContext(null);

// Custom hook to access authentication data
export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;
