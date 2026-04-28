import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ThemeProvider } from '@/store/ThemeContext';
import { LanguageProvider } from '@/store/LanguageContext';
import { CartProvider } from '@/features/shop/CartContext';
import { Toaster } from 'react-hot-toast';
import AppRoutes from '@/routes/AppRoutes';

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <AppRoutes />
              <Toaster position="top-right" />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
