import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import ArtworkPage from "./pages/ArtworkPage.tsx";
import { lazy, Suspense } from "react";

const Studio = lazy(() => import("./pages/Studio.tsx"));
// Unlisted path for the editing page; set VITE_STUDIO_PATH to something only you know.
const STUDIO_PATH = `/${((import.meta.env.VITE_STUDIO_PATH as string | undefined) || "studio").replace(/^\/+|\/+$/g, "")}`;

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/art/:id" element={<ArtworkPage />} />
          <Route
            path={STUDIO_PATH}
            element={
              <Suspense fallback={null}>
                <Studio />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
