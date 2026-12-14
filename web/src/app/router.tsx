import { createBrowserRouter, Navigate } from 'react-router';
import { GuestOnly } from '@/features/auth/presentation/GuestOnly';
import { LoginPage } from '@/features/auth/presentation/LoginPage';
import { RegisterPage } from '@/features/auth/presentation/RegisterPage';
import { RequireAuth } from '@/features/auth/presentation/RequireAuth';
import { CartPage } from '@/features/cart/presentation/CartPage';
import { ProductListPage } from '@/features/catalog/presentation/ProductListPage';
import { ProfilePage } from '@/features/user/presentation/ProfilePage';
import { FormShell } from './FormShell';
import { Layout } from './Layout';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // Trang chủ là danh sách sản phẩm, xem không cần đăng nhập (GET /product/products là public).
      { path: '/', element: <ProductListPage /> },
      { path: '/shop', element: <Navigate to="/" replace /> },
      { path: '/cart', element: <CartPage /> },
      {
        element: <FormShell />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/register', element: <RegisterPage /> },
            ],
          },
          {
            element: <RequireAuth />,
            children: [{ path: '/profile', element: <ProfilePage /> }],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
