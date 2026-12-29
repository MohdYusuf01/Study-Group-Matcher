import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import store from './store/store';
import router from './routes';
import { getMe, setInitialized } from './store/slices/authSlice';
import Loader from './components/common/Loader';

// ─── Auth Initializer ──────────────────────────────────────────
const AuthInitializer = ({ children }) => {
  const dispatch = useDispatch();
  const { accessToken, isInitialized } = useSelector((state) => state.auth);

  useEffect(() => {
    if (accessToken) {
      dispatch(getMe());
    } else {
      dispatch(setInitialized());
    }
  }, [dispatch, accessToken]);

  if (!isInitialized) {
    return <Loader fullScreen />;
  }

  return children;
};

// ─── App Component ─────────────────────────────────────────────
const AppContent = () => {
  return (
    <AuthInitializer>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#f1f5f9',
            },
          },
          error: {
            iconTheme: {
              primary: '#f43f5e',
              secondary: '#f1f5f9',
            },
          },
        }}
      />
    </AuthInitializer>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;
