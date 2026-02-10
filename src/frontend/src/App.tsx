import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from './hooks/useQueries';
import { useState, useEffect } from 'react';
import { Button } from './components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './components/ui/dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Loader2, Store, Package, ShoppingCart, Users, BarChart3, Mic, FileDown, BookOpen, Menu, X } from 'lucide-react';
import DashboardPage from './pages/DashboardPage';
import CategoriesPage from './pages/CategoriesPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import NewSalePage from './pages/NewSalePage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import CustomersPage from './pages/CustomersPage';
import CustomerDetailPage from './pages/CustomerDetailPage';
import InventoryInsightsPage from './pages/InventoryInsightsPage';
import VoiceCommandPage from './pages/VoiceCommandPage';
import ExportsPage from './pages/ExportsPage';
import DocsPage from './pages/DocsPage';
import SettingsPage from './pages/SettingsPage';
import SyncStatusBar from './components/SyncStatusBar';
import { ThemeProvider } from 'next-themes';
import { Toaster } from './components/ui/sonner';
import { VoiceProvider, useVoice } from './voice/VoiceProvider';

function Layout() {
  const { identity, clear, login, loginStatus } = useInternetIdentity();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthenticated = !!identity;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/categories', label: 'Categories', icon: Store },
    { path: '/products', label: 'Products', icon: Package },
    { path: '/sales/new', label: 'New Sale', icon: ShoppingCart },
    { path: '/customers', label: 'Customers', icon: Users },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/voice', label: 'Voice', icon: Mic, isVoice: true },
    { path: '/exports', label: 'Export', icon: FileDown },
    { path: '/docs', label: 'Docs', icon: BookOpen },
  ];

  const handleLogout = async () => {
    await clear();
    setMobileMenuOpen(false);
  };

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Store className="h-6 w-6 text-primary" />
            <h1 className="text-lg font-bold">ShopKeeper</h1>
          </div>
          
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Button onClick={handleLogout} variant="ghost" size="sm">
                  Logout
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </>
            ) : (
              <Button onClick={handleLogin} disabled={loginStatus === 'logging-in'} size="sm">
                {loginStatus === 'logging-in' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </Button>
            )}
          </div>
        </div>

        {isAuthenticated && (
          <>
            <NavBar navItems={navItems} navigate={navigate} />

            {mobileMenuOpen && (
              <MobileNav navItems={navItems} navigate={navigate} setMobileMenuOpen={setMobileMenuOpen} />
            )}
          </>
        )}
      </header>

      <SyncStatusBar />

      <main className="flex-1 container px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t py-6 bg-card">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} ShopKeeper. Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function NavBar({ navItems, navigate }: { navItems: any[]; navigate: any }) {
  const { startListening } = useVoice();

  const handleNavClick = async (item: any) => {
    if (item.isVoice) {
      await startListening();
    }
    navigate({ to: item.path });
  };

  return (
    <nav className="hidden md:block border-t">
      <div className="container px-4">
        <div className="flex gap-1 overflow-x-auto py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.path}
                variant="ghost"
                size="sm"
                onClick={() => handleNavClick(item)}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function MobileNav({ navItems, navigate, setMobileMenuOpen }: { navItems: any[]; navigate: any; setMobileMenuOpen: (open: boolean) => void }) {
  const { startListening } = useVoice();

  const handleNavClick = async (item: any) => {
    if (item.isVoice) {
      await startListening();
    }
    navigate({ to: item.path });
    setMobileMenuOpen(false);
  };

  return (
    <nav className="md:hidden border-t bg-card">
      <div className="container px-4 py-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.path}
              variant="ghost"
              size="sm"
              onClick={() => handleNavClick(item)}
              className="w-full justify-start gap-2"
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          );
        })}
      </div>
    </nav>
  );
}

function ProfileSetup() {
  const [name, setName] = useState('');
  const { mutate: saveProfile, isPending } = useSaveCallerUserProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      saveProfile({ name: name.trim(), role: 'user' });
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Welcome to ShopKeeper</DialogTitle>
          <DialogDescription>
            Please enter your name to get started with managing your shop.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!name.trim() || isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Continue'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AuthenticatedApp() {
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const showProfileSetup = !profileLoading && isFetched && userProfile === null;

  if (profileLoading || !isFetched) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      {showProfileSetup && <ProfileSetup />}
      <Outlet />
    </>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
});

const categoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/categories',
  component: CategoriesPage,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  component: ProductsPage,
});

const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  component: ProductDetailPage,
});

const newSaleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales/new',
  component: NewSalePage,
});

const salesHistoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales/history',
  component: SalesHistoryPage,
});

const customersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers',
  component: CustomersPage,
});

const customerDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers/$customerId',
  component: CustomerDetailPage,
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/inventory',
  component: InventoryInsightsPage,
});

const voiceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/voice',
  component: VoiceCommandPage,
});

const exportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/exports',
  component: ExportsPage,
});

const docsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/docs',
  component: DocsPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  categoriesRoute,
  productsRoute,
  productDetailRoute,
  newSaleRoute,
  salesHistoryRoute,
  customersRoute,
  customerDetailRoute,
  inventoryRoute,
  voiceRoute,
  exportsRoute,
  docsRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <VoiceProvider>
        <RouterProvider router={router} />
        <Toaster />
      </VoiceProvider>
    </ThemeProvider>
  );
}
