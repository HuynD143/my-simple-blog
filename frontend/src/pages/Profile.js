import { useEffect, useState } from "react";
import { API_BASE } from "../config";

export default function Profile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchProfile() {
      const response = await fetch(`${API_BASE}/api/profile`);
      const data = await response.json();
      setUser(data);
    }

    fetchProfile();
  }, []);

  return (
    <section>
      <span>Profile Page</span>
      <h2>Profile</h2>

      {user && (
        <>
          <p>Tên tài khoản: {user.username}</p>
          <p>Email: {user.email}</p>
          <p>SĐT: {user.phone}</p>
        </>
      )}
    </section>
  );
}
