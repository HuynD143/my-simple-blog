import { Link } from "react-router-dom";

export default function NoMatch() {
  return (
    <section className="page-card error-page">
      <span className="badge error-badge">404 Error</span>
      <h2>404: Page Not Found</h2>
      <p>Trang bạn đang tìm không tồn tại.</p>

      <Link to="/" className="read-more-btn home-btn">
        Go Home
      </Link>
    </section>
  );
}
