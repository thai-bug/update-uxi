import ReactDOM from "react-dom/client";
import { RecoilRoot } from "recoil";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ConfigProvider, Spin } from "antd";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import NotFoundPage from "./pages/errors/404";
import { routeTree } from "./routeTree.gen";
import "./index.css";
import "@measured/puck/puck.css";
import "quill/dist/quill.core.css";
const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFoundPage,
  defaultPendingComponent: () => (
    <div className="h-screen flex items-center justify-center">
      <Spin />
    </div>
  ),
  context: {
    queryClient,
  },
});

// Render the app
const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <QueryClientProvider client={queryClient}>
      <RecoilRoot>
        <Toaster />

        <ConfigProvider componentSize="large" prefixCls="epis">
          <RouterProvider router={router} />
        </ConfigProvider>
      </RecoilRoot>

      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
