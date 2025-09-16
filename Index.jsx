import React, { createContext, useContext, useState, useEffect } from 'react';

// ============= CONTEXT D'AUTHENTIFICATION =============
const AuthContext = createContext(null);

// Hook personnalisé pour utiliser le contexte
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

// Provider d'authentification
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    };
    
    setTimeout(checkAuth, 500); // Simuler un délai de chargement
  }, []);

  const login = async (email, password) => {
    // Simuler un appel API
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === 'user@example.com' && password === 'password') {
          const userData = {
            id: 1,
            email,
            name: 'Jean Dupont',
            role: 'user'
          };
          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
          resolve({ success: true });
        } else if (email === 'admin@example.com' && password === 'admin') {
          const userData = {
            id: 2,
            email,
            name: 'Admin User',
            role: 'admin'
          };
          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
          resolve({ success: true });
        } else {
          reject(new Error('Email ou mot de passe incorrect'));
        }
      }, 1000);
    });
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ============= SYSTÈME DE ROUTING SIMPLE =============
const RouterContext = createContext(null);

const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter doit être utilisé dans un Router');
  }
  return context;
};

const SimpleRouter = ({ children }) => {
  const [currentPath, setCurrentPath] = useState('home');
  
  const navigate = (path) => {
    setCurrentPath(path);
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

// ============= COMPOSANT PROTECTED ROUTE =============
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const { navigate } = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('login');
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Chargement...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Vérifier le rôle si nécessaire
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-red-700 mb-2">Accès refusé</h2>
          <p className="text-red-600">
            Vous n'avez pas les permissions nécessaires pour accéder à cette page.
            Rôle requis : {requiredRole}
          </p>
        </div>
      </div>
    );
  }

  return children;
};

// ============= COMPOSANTS DE PAGES =============
const HomePage = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold mb-4">Page d'accueil publique</h1>
    <p className="text-gray-600 mb-4">Cette page est accessible à tous.</p>
    <div className="bg-blue-50 p-4 rounded-lg">
      <p className="text-blue-800">Bienvenue sur notre application React avec authentification Context API!</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
      <p className="text-gray-600 mb-4">Bienvenue, {user?.name}!</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-bold text-lg mb-2">Profil</h3>
          <p className="text-gray-600">Email: {user?.email}</p>
          <p className="text-gray-600">Rôle: {user?.role}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-bold text-lg mb-2">Statistiques</h3>
          <p className="text-gray-600">Connexions: 42</p>
          <p className="text-gray-600">Dernière visite: Aujourd'hui</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-bold text-lg mb-2">Activité</h3>
          <p className="text-gray-600">5 nouvelles notifications</p>
          <p className="text-gray-600">3 messages non lus</p>
        </div>
      </div>
    </div>
  );
};

const AdminPage = () => {
  const { user } = useAuth();
  
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Panel Administrateur</h1>
      <p className="text-gray-600 mb-4">Bienvenue {user?.name}, vous avez accès complet.</p>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-800 mb-3">Fonctionnalités Admin</h2>
        <ul className="space-y-2 text-yellow-700">
          <li>• Gestion des utilisateurs</li>
          <li>• Accès aux logs système</li>
          <li>• Configuration de l'application</li>
          <li>• Statistiques avancées</li>
        </ul>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user } = useAuth();
  
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Mon Profil</h1>
      <div className="bg-white shadow rounded-lg p-6 max-w-2xl">
        <div className="mb-4 pb-4 border-b">
          <label className="text-gray-600 text-sm">Nom complet</label>
          <p className="font-semibold text-lg">{user?.name}</p>
        </div>
        <div className="mb-4 pb-4 border-b">
          <label className="text-gray-600 text-sm">Adresse email</label>
          <p className="font-semibold text-lg">{user?.email}</p>
        </div>
        <div className="mb-4 pb-4 border-b">
          <label className="text-gray-600 text-sm">ID utilisateur</label>
          <p className="font-semibold text-lg">#{user?.id}</p>
        </div>
        <div className="mb-4">
          <label className="text-gray-600 text-sm">Rôle</label>
          <p className="font-semibold text-lg capitalize">{user?.role}</p>
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { navigate } = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Connexion</h2>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            placeholder="user@example.com"
            required
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Mot de passe
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            placeholder="Mot de passe"
            required
          />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? 'Connexion...' : 'Se connecter'}
        </button>

        <div className="mt-6 p-4 bg-gray-50 rounded">
          <p className="text-sm text-gray-600 font-semibold mb-2">Comptes de test:</p>
          <p className="text-xs text-gray-500">Utilisateur: user@example.com / password</p>
          <p className="text-xs text-gray-500">Admin: admin@example.com / admin</p>
        </div>
      </div>
    </div>
  );
};

// ============= COMPOSANT DE NAVIGATION =============
const Navigation = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const { navigate, currentPath } = useRouter();

  const handleLogout = () => {
    logout();
    navigate('home');
  };

  const navItems = [
    { path: 'home', label: 'Accueil', public: true },
    { path: 'dashboard', label: 'Dashboard', public: false },
    { path: 'profile', label: 'Profil', public: false },
    { path: 'admin', label: 'Admin', public: false, role: 'admin' },
  ];

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex space-x-4">
          {navItems.map(item => {
            if (!item.public && !isAuthenticated) return null;
            if (item.role && user?.role !== item.role) return null;
            
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`hover:text-gray-300 px-3 py-1 rounded ${
                  currentPath === item.path ? 'bg-gray-700' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        
        <div>
          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              <span className="text-sm">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
              >
                Déconnexion
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('login')}
              className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded"
            >
              Connexion
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

// ============= APPLICATION PRINCIPALE =============
export default function App() {
  return (
    <SimpleRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SimpleRouter>
  );
}

const AppContent = () => {
  const { currentPath } = useRouter();

  const renderPage = () => {
    switch(currentPath) {
      case 'home':
        return <HomePage />;
      case 'login':
        return <LoginPage />;
      case 'dashboard':
        return (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        );
      case 'profile':
        return (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        );
      case 'admin':
        return (
          <ProtectedRoute requiredRole="admin">
            <AdminPage />
          </ProtectedRoute>
        );
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main>
        {renderPage()}
      </main>
    </div>
  );
};