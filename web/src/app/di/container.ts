import { env } from '@/core/config/env';
import { FetchHttpClient } from '@/core/http/FetchHttpClient';
import { browserStorage } from '@/core/storage/KeyValueStorage';
import { Login } from '@/features/auth/application/Login';
import { Logout } from '@/features/auth/application/Logout';
import { Register } from '@/features/auth/application/Register';
import type { TokenStore } from '@/features/auth/domain/TokenStore';
import { AuthApiRepository } from '@/features/auth/infrastructure/AuthApiRepository';
import { StorageTokenStore } from '@/features/auth/infrastructure/StorageTokenStore';
import type { CartStore } from '@/features/cart/domain/CartStore';
import { StorageCartStore } from '@/features/cart/infrastructure/StorageCartStore';
import { ListCategories } from '@/features/catalog/application/ListCategories';
import { ListProducts } from '@/features/catalog/application/ListProducts';
import { CatalogApiRepository } from '@/features/catalog/infrastructure/CatalogApiRepository';
import { GetCurrentUser } from '@/features/user/application/GetCurrentUser';
import { UserApiRepository } from '@/features/user/infrastructure/UserApiRepository';

// Composition root: nơi DUY NHẤT ghép interface (domain) với implementation (infrastructure).
export type Container = {
  tokenStore: TokenStore;
  login: Login;
  register: Register;
  logout: Logout;
  getCurrentUser: GetCurrentUser;
  listProducts: ListProducts;
  listCategories: ListCategories;
  cartStore: CartStore;
};

type Options = {
  onUnauthorized?: () => void;
};

export function createContainer({ onUnauthorized }: Options = {}): Container {
  const tokenStore = new StorageTokenStore(browserStorage);
  const http = new FetchHttpClient({
    baseUrl: env.apiBaseUrl,
    getToken: () => tokenStore.get(),
    onUnauthorized: () => {
      tokenStore.clear();
      onUnauthorized?.();
    },
  });

  const authRepo = new AuthApiRepository(http);
  const userRepo = new UserApiRepository(http);
  const catalogRepo = new CatalogApiRepository(http);

  return {
    tokenStore,
    login: new Login(authRepo, tokenStore),
    register: new Register(authRepo, tokenStore),
    logout: new Logout(tokenStore),
    getCurrentUser: new GetCurrentUser(userRepo),
    listProducts: new ListProducts(catalogRepo),
    listCategories: new ListCategories(catalogRepo),
    cartStore: new StorageCartStore(browserStorage),
  };
}
