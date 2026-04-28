# Nexora Commerce - Production-Grade E-Commerce Platform

A modern, production-ready SaaS e-commerce platform built with React 18, TypeScript, and TailwindCSS.

## 🚀 Features

- **Authentication System**: Complete auth flow with login, register, forgot password, and reset password
- **Role-Based Access Control (RBAC)**: Admin and Customer roles with protected routes
- **Multi-Language Support**: English and Arabic with RTL support
- **Theme Support**: Dark mode and Light mode
- **Admin Dashboard**: SaaS-level admin panel for managing products, orders, and users
- **E-Commerce Features**: Product catalog, shopping cart, checkout, and order management
- **Mobile-First Design**: Fully responsive design optimized for all devices
- **Enterprise Architecture**: Clean, scalable code structure

## 🛠️ Tech Stack

### Core
- **React** 18.3.1 (stable)
- **TypeScript** 5.7.3
- **Vite** 5.4.18

### UI & Styling
- **TailwindCSS** 3.4.17
- **shadcn/ui** (component library)
- **Lucide React** (icons)

### State Management & Data Fetching
- **React Router DOM** 6.28.1
- **TanStack Query (React Query)** 5.62.17
- **Axios** 1.7.9

## 📁 Project Structure

```
nexora-commerce/
├── src/
│   ├── app/               # Application bootstrap
│   │   └── App.tsx        # Main app with providers
│   ├── components/        # Reusable UI components
│   ├── hooks/             # Custom React hooks
│   ├── i18n/              # Translations (en.json, ar.json)
│   ├── layouts/           # Layout components
│   ├── modules/           # Feature modules
│   ├── pages/             # Route pages
│   ├── routes/            # Routing configuration
│   ├── services/          # API services
│   ├── store/             # Context providers
│   ├── utils/             # Utility functions
│   └── main.tsx           # Entry point
├── .env                   # Environment variables
├── tailwind.config.js     # TailwindCSS config
└── vite.config.ts         # Vite config
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
