import { Authenticated } from "@refinedev/core";
import { RefineKbar } from "@refinedev/kbar";

import "@refinedev/antd/dist/reset.css";
import "@shared-styles/descriptions.css";
import "@shared-styles/clickable-elements.css";

import { AcceptInvitationPage, LoginPage, PasswordRecoveryPage, RegisterFromInvitationPage } from "@features-auth/pages";
import { ThemedLayoutV2 } from "@refinedev/antd";
import {
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { Header, Sider, OrganizerAccessChecker } from "@shared-components";
import {
  AUTHENTICATED_ROUTE_PAGE_COMPONENT_MAP,
  isOrganizerRequiredRoute,
  ROUTES,
} from "@shared-constants";
import { PermissionContextProvider } from "@shared-contexts/PermissionContextProvider";
import { AppContextProvider } from "@shared-contexts/AppContextProvider";
import { Navigate, Outlet, Route, Routes } from "react-router";

const App = () => {
  return (
    <AppContextProvider>
      <Routes>
        <Route
          element={
            <Authenticated appendCurrentPathToQuery={false} key="protected-routes" redirectOnFail={ROUTES.login}>
              <PermissionContextProvider>
                <ThemedLayoutV2 Header={Header} Sider={Sider}>
                  <Outlet />
                </ThemedLayoutV2>
              </PermissionContextProvider>
            </Authenticated>
          }
        >
          <Route
            path="/"
            element={<Navigate replace to={ROUTES.businessUnits} />}
          />
          {Object.entries(AUTHENTICATED_ROUTE_PAGE_COMPONENT_MAP).map(
            ([path, Component]) => {
              const requiresOrganizerAccess = isOrganizerRequiredRoute(path);
              
              let element = <Component />;
              
              if (requiresOrganizerAccess) {
                element = (
                  <OrganizerAccessChecker>
                    {element}
                  </OrganizerAccessChecker>
                );
              }

              return (
                <Route
                  key={path}
                  index={path === ROUTES.businessUnits}
                  path={path}
                  element={element}
                />
              );
            }
          )}
        </Route>

        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.recover} element={<PasswordRecoveryPage />} />
        <Route path="/auth/invitations/accept/:token" element={<AcceptInvitationPage />} />
        <Route path="/auth/invitations/register/:token" element={<RegisterFromInvitationPage />} />
      </Routes>

      <RefineKbar />
      <UnsavedChangesNotifier />
      <DocumentTitleHandler />
    </AppContextProvider>
  );
};

export default App;
