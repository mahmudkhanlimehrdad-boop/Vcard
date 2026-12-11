import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type {
  BusinessCard,
  CardStats,
  GuildType,
  TemplateId,
  UserProfile,
} from './types';
import { auth } from './lib/firebase';
import { ensureUserProfile, signOutAccount } from './lib/firebaseAuth';
import { cardRepository } from './lib/repository';
import { fetchOwnerCardsStats } from './lib/stats';
import { getStoredTheme, saveTheme, type AppTheme } from './lib/storage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { WizardPage } from './components/WizardPage';
import { PublicCardPage } from './components/PublicCardPage';
import { PrintReadyPage } from './components/PrintReadyPage';
import { PricingPage } from './components/PricingPage';
import { NearbyPage } from './components/NearbyPage';
import { AuthModal } from './components/AuthModal';

interface CreatePrefill {
  guild?: GuildType;
  templateId?: TemplateId;
  editingCard?: BusinessCard | null;
}

function getCurrentPath(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

export default function App() {
  const [path, setPath] = useState<string>(() => getCurrentPath());
  const [theme, setTheme] = useState<AppTheme>(() => getStoredTheme());
  const [savedCards, setSavedCards] = useState<BusinessCard[]>([]);
  const [cardStatsMap, setCardStatsMap] = useState<Record<string, CardStats>>({});
  const [createPrefill, setCreatePrefill] = useState<CreatePrefill>({});
  const [printDraftCard, setPrintDraftCard] = useState<BusinessCard | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Listen for Firebase Auth state before running user-scoped queries
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const profile = await ensureUserProfile(user);
          setUserProfile(profile);
          await cardRepository.syncLocalCardsToCloud?.();
        } catch (err) {
          console.error('Profile load error:', err);
        }
      } else {
        setUserProfile(null);
        setCardStatsMap({});
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    const profile = await ensureUserProfile(auth.currentUser);
    setUserProfile(profile);
  }, []);

  // Load saved cards & stats once auth readiness is known
  const refreshCards = useCallback(async () => {
    if (!authReady) return;
    const list = await cardRepository.listCards();
    setSavedCards(list);
    if (auth.currentUser) {
      try {
        const stats = await fetchOwnerCardsStats();
        setCardStatsMap(stats);
      } catch (err) {
        console.error('Stats fetch error:', err);
      }
    }
  }, [authReady]);

  useEffect(() => {
    if (authReady) {
      void refreshCards();
    }
  }, [authReady, firebaseUser?.uid, refreshCards]);

  // Browser history listener
  useEffect(() => {
    const handlePopState = () => {
      setPath(getCurrentPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (nextPath !== currentFull) {
      window.history.pushState({}, '', nextPath);
    }
    const [pathnameOnly] = nextPath.split('?');
    setPath(pathnameOnly || '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const openAuthModal = (reason?: string) => {
    setAuthReason(reason);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setUserProfile(null);
    setCardStatsMap({});
  };

  const handleStartCreate = (options?: {
    guild?: GuildType;
    templateId?: TemplateId;
  }) => {
    setCreatePrefill({
      guild: options?.guild,
      templateId: options?.templateId,
      editingCard: null,
    });
    navigate('/create');
  };

  const handleEditCard = async (cardId: string) => {
    const found = await cardRepository.getCardById(cardId);
    if (!found) return;
    setCreatePrefill({ editingCard: found });
    navigate('/create');
  };

  const handleDeleteCard = async (cardId: string) => {
    await cardRepository.deleteCard(cardId);
    await refreshCards();
  };

  const handleOpenPrint = (card: BusinessCard) => {
    setPrintDraftCard(card);
    navigate(`/print/${encodeURIComponent(card.slug)}`);
  };

  // Match /print/{slug} print-ready route
  const printMatch = path.match(/^\/print\/([^/]+)\/?$/);
  if (printMatch) {
    const slug = decodeURIComponent(printMatch[1]);
    return (
      <ErrorBoundary>
        <PrintReadyPage
          slug={slug}
          draftCard={printDraftCard}
          onBack={() => {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              navigate(`/c/${encodeURIComponent(slug)}`);
            }
          }}
        />
      </ErrorBoundary>
    );
  }

  // Match /c/{slug} public route
  const publicMatch = path.match(/^\/c\/([^/]+)\/?$/);
  if (publicMatch) {
    const slug = decodeURIComponent(publicMatch[1]);
    return (
      <ErrorBoundary>
        <PublicCardPage
          slug={slug}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigateHome={() => navigate('/')}
          onOpenPrint={handleOpenPrint}
          onCreateOwn={() => handleStartCreate()}
        />
      </ErrorBoundary>
    );
  }

  const isWizardRoute = path === '/create' || path.startsWith('/edit');
  const isPricingRoute = path === '/pricing';
  const isNearbyRoute = path === '/nearby';

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 overflow-x-clip pb-20 md:pb-0">
        <Header
          currentPath={path}
          onNavigate={(next) => {
            if (next === '/create') {
              handleStartCreate();
            } else {
              navigate(next);
            }
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
          userProfile={userProfile}
          onOpenAuth={() => openAuthModal()}
          onSignOut={handleSignOut}
        />

        <div className="flex-1">
          {isNearbyRoute ? (
            <NearbyPage
              savedCards={savedCards}
              userProfile={userProfile}
              onOpenCard={(slug) => navigate(`/c/${encodeURIComponent(slug)}`)}
              onOpenAuth={(reason) => openAuthModal(reason)}
              onRefreshCards={refreshCards}
            />
          ) : isPricingRoute ? (
            <PricingPage
              userProfile={userProfile}
              onRequireAuth={() =>
                openAuthModal('برای ارتقای پلن و ثبت تراکنش، ابتدا وارد حساب خود شوید.')
              }
              onPlanUpdated={refreshProfile}
              onBack={() => navigate('/')}
            />
          ) : isWizardRoute ? (
            <WizardPage
              initialGuild={createPrefill.guild}
              initialTemplateId={createPrefill.templateId}
              editingCard={createPrefill.editingCard}
              userPlan={userProfile?.plan ?? 'free'}
              savedCardCount={savedCards.length}
              isAuthenticated={Boolean(firebaseUser)}
              onRequireAuth={(reason) => openAuthModal(reason)}
              onOpenPricing={() => navigate('/pricing')}
              onSaved={() => {
                void refreshCards();
              }}
              onOpenCard={(slug) => navigate(`/c/${encodeURIComponent(slug)}`)}
              onOpenPrint={handleOpenPrint}
              onCancel={() => navigate('/')}
            />
          ) : (
            <HomePage
              savedCards={savedCards}
              userProfile={userProfile}
              cardStatsMap={cardStatsMap}
              onStartCreate={handleStartCreate}
              onOpenCard={(slug) => navigate(`/c/${encodeURIComponent(slug)}`)}
              onOpenPrint={handleOpenPrint}
              onEditCard={handleEditCard}
              onDeleteCard={handleDeleteCard}
              onOpenAuth={() => openAuthModal()}
              onOpenPricing={() => navigate('/pricing')}
              onOpenNearby={(radiusKm) =>
                navigate(radiusKm ? `/nearby?r=${radiusKm}` : '/nearby')
              }
            />
          )}
        </div>

        <Footer
          onNavigate={(next) => {
            if (next === '/create') {
              handleStartCreate();
            } else {
              navigate(next);
            }
          }}
        />

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={async (user) => {
            const profile = await ensureUserProfile(user);
            setUserProfile(profile);
            await cardRepository.syncLocalCardsToCloud?.();
            await refreshCards();
          }}
          reasonMessage={authReason}
        />
      </div>
    </ErrorBoundary>
  );
}
