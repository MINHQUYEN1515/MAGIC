import { useState, type FormEvent } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useDeps } from '@/app/di/useDeps';
import { useCart } from '@/features/cart/presentation/useCart';
import { CartIcon, SearchIcon, UserIcon } from '@/shared/ui/icons';

export function Layout() {
  const { tokenStore } = useDeps();
  // useLocation để header vẽ lại sau mỗi lần điều hướng (vd. vừa đăng nhập xong).
  useLocation();
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const loggedIn = Boolean(tokenStore.get());
  const { count } = useCart();

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="FPT Clone – trang chủ">
            <span className="brand-mark">FPT</span>
            <span className="brand-name">Clone</span>
          </Link>
          {/* key: đổi từ khoá trên URL (vd. bấm logo) thì ô tìm kiếm cập nhật theo. */}
          <SearchBox key={query} initial={query} />
          <nav className="header-actions" aria-label="Tài khoản và giỏ hàng">
            <Link to="/cart" className="header-action" aria-label={`Giỏ hàng, ${count} sản phẩm`}>
              <span className="header-icon">
                <CartIcon />
                {count > 0 && <span className="badge">{count > 99 ? '99+' : count}</span>}
              </span>
              <span className="header-action-label">Giỏ hàng</span>
            </Link>
            <Link to={loggedIn ? '/profile' : '/login'} className="header-action">
              <span className="header-icon">
                <UserIcon />
              </span>
              <span className="header-action-label">{loggedIn ? 'Tài khoản' : 'Đăng nhập'}</span>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <p className="footer-brand">
            <span className="brand-mark">FPT</span> Clone
          </p>
          <p>Dự án học tập. Dữ liệu và hình ảnh sản phẩm lấy từ FPT Shop, chỉ dùng để thử nghiệm.</p>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} FPT Clone</div>
      </footer>
      {/* Router không tự cuộn khi đổi trang: thiếu cái này thì từ cuối trang dài bấm sang trang ngắn
          sẽ chỉ thấy khoảng trống + footer. */}
      <ScrollRestoration />
    </>
  );
}

function SearchBox({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/?${new URLSearchParams({ q })}` : '/');
  };

  return (
    <form role="search" className="search" onSubmit={onSubmit}>
      {/* Kính lúp chỉ để trang trí, gửi bằng phím Enter/nút "Tìm" trên bàn phím (search-fields). */}
      <span className="search-icon">
        <SearchIcon width={18} height={18} />
      </span>
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Bạn muốn tìm gì hôm nay?"
        aria-label="Tìm sản phẩm"
        maxLength={100}
      />
    </form>
  );
}
