import { Outlet } from 'react-router';

// Khung cho các trang form (đăng nhập, đăng ký, tài khoản): thẻ ở giữa trang.
export function FormShell() {
  return (
    <section className="page">
      <div className="container">
        <Outlet />
      </div>
    </section>
  );
}
