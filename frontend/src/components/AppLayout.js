import { useState } from "react";
import { Link, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import Home from "../pages/Home";
import About from "../pages/About";
import Posts from "../pages/Posts";
import PostLists from "../pages/PostLists";
import Post from "../pages/Post";
import Login from "../pages/Login";
import NewPost from "../pages/NewPost";
import Stats from "../pages/Stats";
import NoMatch from "../pages/NoMatch";

export default function AppLayout() {
  const [user, setUser] = useState(null);

  function logOut() {
    setUser(null);
  }

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1 className="logo">My React Blog</h1>
          <nav className="nav">
            <Link className="nav-link" to="/">Home</Link>
            <Link className="nav-link" to="/posts">Posts</Link>
            <Link className="nav-link" to="/about">About</Link>
            <span className="nav-separator">|</span>
            {user && <Link className="nav-link" to="/stats">Stats</Link>}
            {user && <Link className="nav-link" to="/newpost">New Post</Link>}
            {!user && <Link className="nav-link" to="/login">Login</Link>}
            {user && (
              <span className="nav-link" onClick={logOut}>Logout</span>
            )}
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/posts" element={<Posts />}>
              <Route index element={<PostLists />} />
              <Route path=":slug" element={<Post />} />
            </Route>
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login onLogin={setUser} />} />
            <Route
              path="/stats"
              element={
                <ProtectedRoute user={user}>
                  <Stats />
                </ProtectedRoute>
              }
            />
            <Route
              path="/newpost"
              element={
                <ProtectedRoute user={user}>
                  <NewPost />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NoMatch />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
