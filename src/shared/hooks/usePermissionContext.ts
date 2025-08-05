import { useContext } from "react";
import { PermissionContext } from "@shared-contexts/PermissionContextProvider";

export const usePermissionContext = () => {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error("usePermissionContext must be used within PermissionContextProvider");
  }
  return context;
};