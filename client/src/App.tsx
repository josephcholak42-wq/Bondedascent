import { useEffect, useRef } from "react";
import { Switch, Route, Redirect, Router as WouterRouter, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ClerkProvider, SignIn, SignUp, useAuth as useClerkAuth, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import AuthPage from "@/pages/auth";
import RitualsPage from "@/pages/rituals";
import LimitsPage from "@/pages/limits";
import SecretsPage from "@/pages/secrets";
import WagersPage from "@/pages/wagers";
import RatingsPage from "@/pages/ratings";
import PlaySessionsPage from "@/pages/play-sessions";
import CountdownEventsPage from "@/pages/countdown-events";
import AchievementsPage from "@/pages/achievements";
import StandingOrdersPage from "@/pages/standing-orders";
import PermissionRequestsPage from "@/pages/permission-requests";
import ConflictsPage from "@/pages/conflicts";
import DesiredChangesPage from "@/pages/desired-changes";
import DevotionsPage from "@/pages/devotions";
import IntensityLadderPage from "@/pages/intensity-ladder";
import ObedienceTrialsPage from "@/pages/obedience-trials";
import SensationRoulettePage from "@/pages/sensation-roulette";
import ProtocolLockboxPage from "@/pages/protocol-lockbox";
import EnduranceChallengesPage from "@/pages/endurance-challenges";
import SubStatusPage from "@/pages/sub-status";
import DomOverviewPage from "@/pages/dom-overview";
import ResetPasswordPage from "@/pages/reset-password";
import LockedMediaPage from "@/pages/locked-media";
import SceneScriptsPage from "@/pages/scene-scripts";
import RoleplayLibraryPage from "@/pages/roleplay-library";
import ContractsPage from "@/pages/contracts";
import TrainingProgramsPage from "@/pages/training-programs";
import AnalyticsPage from "@/pages/analytics";
import AdminPanel from "@/pages/admin-panel";
import { useAuth } from "@/lib/hooks";
import { Loader2 } from "lucide-react";
import ProfileLinkPage from "@/pages/profile-link";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY for Clerk authentication.");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#FF2A3C",
    colorForeground: "#F8F9FA",
    colorMutedForeground: "#A6A6AD",
    colorDanger: "#FF2A3C",
    colorBackground: "#141418",
    colorInput: "#09090B",
    colorInputForeground: "#F8F9FA",
    colorNeutral: "#F8F9FA",
    fontFamily: "Montserrat, Inter, sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#111113] border border-white/10 rounded-2xl w-[440px] max-w-full overflow-hidden",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-white",
    headerSubtitle: "text-zinc-400",
    socialButtonsBlockButtonText: "text-zinc-200",
    formFieldLabel: "text-zinc-300",
    footerActionLink: "text-[#FF2A3C] hover:text-[#FF6B57]",
    footerActionText: "text-zinc-500",
    dividerText: "text-zinc-500",
    identityPreviewEditButton: "text-[#FF2A3C] hover:text-[#FF6B57]",
    formFieldSuccessText: "text-[#FFB800]",
    alertText: "text-[#FF6B57]",
    logoBox: "mb-4",
    logoImage: "h-10 w-auto",
    socialButtonsBlockButton: "border-white/10 bg-zinc-950 hover:bg-zinc-900",
    formButtonPrimary: "bg-[#FF2A3C] hover:bg-[#FF6B57] text-[#F8F9FA]",
    formFieldInput: "bg-zinc-950 border-white/10 text-white",
    footerAction: "text-zinc-500",
    dividerLine: "bg-white/10",
    alert: "border-[#FF2A3C]/50 bg-[#FF2A3C]/10",
    otpCodeFieldInput: "border-white/10 bg-zinc-950 text-white",
    formFieldRow: "text-zinc-300",
    main: "text-zinc-200",
  },
};

function LoadingScreen() {
  return (
    <div className="after-dark-shell min-h-screen flex flex-col items-center justify-center gap-3">
      <Loader2 data-icon-tone="neutral" className="animate-spin text-red-500" size={44} />
      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400 font-black">Loading secure interface</p>
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { data: user, isLoading } = useAuth();

  if (!isLoaded || (isSignedIn && isLoading)) {
    return <LoadingScreen />;
  }

  if (!isSignedIn) return <Redirect to="/" />;
  if (!user) return <ProfileLinkPage />;

  return <Component />;
}

function HomeRoute() {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { data: user, isLoading } = useAuth();

  if (!isLoaded || (isSignedIn && isLoading)) {
    return <LoadingScreen />;
  }

  if (!isSignedIn) return <AuthPage />;
  if (!user) return <ProfileLinkPage />;
  return <Dashboard />;
}

function AuthRoute() {
  return <Redirect to="/" />;
}

function SignInPage() {
  return (
    <div className="after-dark-shell flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="after-dark-shell flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </div>
  );
}

function ProtectedDashboard() {
  return <ProtectedRoute component={Dashboard} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRoute} />
      <Route path="/playroom" component={ProtectedDashboard} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/rituals" component={() => <ProtectedRoute component={RitualsPage} />} />
      <Route path="/limits" component={() => <ProtectedRoute component={LimitsPage} />} />
      <Route path="/secrets" component={() => <ProtectedRoute component={SecretsPage} />} />
      <Route path="/wagers" component={() => <ProtectedRoute component={WagersPage} />} />
      <Route path="/ratings" component={() => <ProtectedRoute component={RatingsPage} />} />
      <Route path="/play-sessions" component={() => <ProtectedRoute component={PlaySessionsPage} />} />
      <Route path="/countdown-events" component={() => <ProtectedRoute component={CountdownEventsPage} />} />
      <Route path="/achievements" component={() => <ProtectedRoute component={AchievementsPage} />} />
      <Route path="/standing-orders" component={() => <ProtectedRoute component={StandingOrdersPage} />} />
      <Route path="/permission-requests" component={() => <ProtectedRoute component={PermissionRequestsPage} />} />
      <Route path="/conflicts" component={() => <ProtectedRoute component={ConflictsPage} />} />
      <Route path="/desired-changes" component={() => <ProtectedRoute component={DesiredChangesPage} />} />
      <Route path="/devotions" component={() => <ProtectedRoute component={DevotionsPage} />} />
      <Route path="/intensity-ladder" component={() => <ProtectedRoute component={IntensityLadderPage} />} />
      <Route path="/obedience-trials" component={() => <ProtectedRoute component={ObedienceTrialsPage} />} />
      <Route path="/sensation-roulette" component={() => <ProtectedRoute component={SensationRoulettePage} />} />
      <Route path="/protocol-lockbox" component={() => <ProtectedRoute component={ProtocolLockboxPage} />} />
      <Route path="/endurance-challenges" component={() => <ProtectedRoute component={EnduranceChallengesPage} />} />
      <Route path="/locked-media" component={() => <ProtectedRoute component={LockedMediaPage} />} />
      <Route path="/scene-scripts" component={() => <ProtectedRoute component={SceneScriptsPage} />} />
      <Route path="/roleplay-library" component={() => <ProtectedRoute component={RoleplayLibraryPage} />} />
      <Route path="/contracts" component={() => <ProtectedRoute component={ContractsPage} />} />
      <Route path="/training-programs" component={() => <ProtectedRoute component={TrainingProgramsPage} />} />
      <Route path="/analytics" component={() => <ProtectedRoute component={AnalyticsPage} />} />
      <Route path="/admin" component={() => <ProtectedRoute component={AdminPanel} />} />
      <Route path="/journal">{() => { window.location.href = "/?view=journal"; return null; }}</Route>
      <Route path="/sub-status" component={() => <ProtectedRoute component={SubStatusPage} />} />
      <Route path="/dom-overview" component={() => <ProtectedRoute component={DomOverviewPage} />} />
      <Route path="/auth" component={AuthRoute} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to return to your shared space",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "A private space for the two of you",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const activeQueryClient = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const nextUserId = user?.id ?? null;
      if (previousUserId.current !== undefined && previousUserId.current !== nextUserId) {
        activeQueryClient.clear();
      }
      previousUserId.current = nextUserId;
    });
    return unsubscribe;
  }, [addListener, activeQueryClient]);

  return null;
}

export default function ClerkApp() {
  return (
    <WouterRouter base={basePath}>
      <App />
    </WouterRouter>
  );
}
