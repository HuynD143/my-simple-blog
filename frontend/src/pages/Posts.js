import { Outlet } from "react-router-dom";

export default function Posts() {
  return (
    <section className="page-card">
      <span className="badge">Blog Section</span>
      <h2>Blog Posts</h2>
      <p className="section-text">
        Chọn một bài viết bên dưới để xem nội dung chi tiết.
      </p>

      <Outlet />
    </section>
  );
}
