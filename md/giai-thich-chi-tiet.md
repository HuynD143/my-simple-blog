# Giải thích chi tiết: Backend Server, Luồng Login và Luồng NewPost

---

## 1. Toàn bộ hàm trong `backend/server.js`

### Khởi tạo ứng dụng

```js
const BlogPosts = require("./data/blogPosts");
const bodyParser = require("body-parser");
const jsonParser = bodyParser.json();

app.use(cors());
```

- `BlogPosts` được import từ `data/blogPosts.js` dưới dạng **named export** `{ BlogPosts }` — truy cập mảng qua `BlogPosts.BlogPosts`.
- `body-parser` là thư viện parse body của request. `bodyParser.json()` tạo ra middleware `jsonParser`.
- Khác với phiên bản cũ dùng `app.use(express.json())` cho toàn app, phiên bản này truyền `jsonParser` **trực tiếp vào từng route POST** cần đọc body — các route GET không cần.
- `app.use(cors())` cho phép frontend (`localhost:3000`) gọi sang backend (`localhost:8080`).

---

### Route `GET /`

```js
app.get("/", (req, res) => {
  res.send("Backend blog app is running!");
});
```

Kiểm tra nhanh server còn sống không.

---

### Route `GET /api/posts`

```js
app.get("/api/posts", function (req, res) {
  res.send(JSON.stringify(BlogPosts.BlogPosts));
});
```

Trả về toàn bộ mảng `BlogPosts.BlogPosts` dưới dạng JSON string. Dùng `JSON.stringify()` thủ công thay vì `res.json()`.

---

### Route `GET /api/post/:slug`

```js
app.get("/api/post/:slug", function (req, res) {
  const slug = req.params.slug;
  const post = BlogPosts.BlogPosts.find((element) => element.slug === slug);
  if (post) res.send(JSON.stringify(post));
  else res.status(404).send("Not found");
});
```

- Lấy `slug` từ URL params.
- Dùng `.find()` tìm trong mảng.
- Nếu không tìm thấy → trả `"Not found"` với HTTP 404.

---

### Route `POST /api/post`

```js
app.post("/api/post", jsonParser, (req, res) => {
  const post = {
    slug: req.body.slug,
    title: req.body.title,
    description: req.body.description,
  };
  BlogPosts.BlogPosts.push(post);
  res.status(200).send({ message: "Posted successful" });
});
```

- `jsonParser` được truyền thẳng vào route (không dùng `app.use`) — chỉ route này mới parse JSON body.
- Tạo object `post` từ `req.body` rồi **`.push()`** vào cuối mảng `BlogPosts.BlogPosts`.
- Không có validation, không có normalizeSlug, không kiểm tra trùng slug.
- Trả HTTP 200 + `{ message: "Posted successful" }`.

> **Quan trọng:** Bài viết được lưu vào mảng trong **RAM**. Server restart → mất hết.

---

### Route `POST /api/login`

```js
app.post("/api/login", jsonParser, (req, res) => {
  const creds = {
    username: req.body.username,
    password: req.body.password,
  };
  if (creds.username === "admin" && creds.password === "123") {
    res.status(200).send({ message: "Login successful" });
  } else {
    res.status(400).send({ message: "Login failed" });
  }
});
```

- `jsonParser` parse body chứa username/password.
- So sánh cứng với `"admin"` / `"123"`.
- Nếu đúng → HTTP 200 `{ message: "Login successful" }` — **không trả thông tin user**.
- Nếu sai → HTTP 400 `{ message: "Login failed" }`.
- Không có JWT, không có session.

---

## 2. Luồng Login — Từ Form đến Trạng thái Đăng nhập

### 2.1. `user` state được quản lý ở đâu?

Khác với phiên bản cũ (state ở `App.js`), phiên bản này quản lý state **trong `AppLayout.js`**:

```js
// AppLayout.js
const [user, setUser] = useState(null);

function logOut() {
  setUser(null);
}
```

`App.js` đã được đơn giản hóa hoàn toàn — chỉ wrap Router:

```js
// App.js
function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
```

`AppLayout` chứa luôn cả nav và tất cả `<Routes>`. `setUser` được truyền thẳng vào `Login` qua prop `onLogin`:

```js
<Route path="/login" element={<Login onLogin={setUser} />} />
```

---

### 2.2. Luồng khi người dùng nhập form và bấm Login

Form trong `Login.js` không dùng `onSubmit` — thay vào đó có button với `onClick={handleLogin}`:

```
[Người dùng nhập username] → onChange → setCreds({ ...creds, username: e.target.value })
[Người dùng nhập password] → onChange → setCreds({ ...creds, password: e.target.value })
[Bấm nút Login]            → gọi handleLogin()
```

**Trong `handleLogin()` (Login.js):**

```
1. fetch POST /api/login          → gửi { username, password } lên backend
2a. Nếu response.ok (HTTP 200):
      onLogin({ username: creds.username })  → gọi setUser() trong AppLayout
      navigate("/stats")                     → chuyển hướng sang trang Stats
2b. Nếu !response.ok:
      setError("Invalid username or password!")  → hiển thị lỗi
3. Nếu network error:
      setError("Login failed!")
```

**Điểm khác biệt quan trọng so với phiên bản cũ:**
- Backend chỉ trả `{ message: "Login successful" }` — **không trả dữ liệu user**.
- Frontend tự tạo object user từ state `creds`: `{ username: creds.username }`.
- Không có `localStorage` — khi F5 trang, `user` reset về `null`, người dùng phải login lại.

---

### 2.3. ProtectedRoute hoạt động như thế nào?

```js
// ProtectedRoute.js
function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
```

Logic không thay đổi:
- `user === null` → redirect `/login`.
- `user` có giá trị → render component con.

Trong `AppLayout.js`, hai route được bảo vệ:

```js
<Route path="/stats"   element={<ProtectedRoute user={user}><Stats /></ProtectedRoute>} />
<Route path="/newpost" element={<ProtectedRoute user={user}><NewPost /></ProtectedRoute>} />
```

`Stats` không còn nhận prop `user` — nó chỉ hiển thị nội dung tĩnh, việc kiểm tra quyền đã do `ProtectedRoute` lo.

---

### 2.4. Nav thay đổi theo trạng thái đăng nhập

```js
// AppLayout.js — trong nav
{user && <Link to="/stats">Stats</Link>}
{user && <Link to="/newpost">New Post</Link>}
{!user && <Link to="/login">Login</Link>}
{user && <span onClick={logOut}>Logout</span>}
```

- Chưa đăng nhập: thấy "Login", không thấy "Stats", "New Post", "Logout".
- Đã đăng nhập: thấy "Stats", "New Post", "Logout", không thấy "Login".

---

## 3. Luồng NewPost — Từ Form đến Bài Viết Được Lưu

### 3.1. Validation phía Frontend (trước khi gửi lên server)

`NewPost.js` dùng **React Hook Form** với validation đơn giản:

| Trường | Quy tắc |
|---|---|
| `slug` | `required: true` — chỉ báo "Slug is required" |
| `title` | `required: true` — chỉ báo "Title is required" |
| `description` | `required: true` — chỉ báo "Description is required" |

Không có kiểm tra pattern (chữ thường, số, dấu `-`) như phiên bản cũ.

---

### 3.2. Luồng khi form hợp lệ và bấm "Add New"

```
[Người dùng điền đủ slug + title + description]
    → bấm "Add New"
    → React Hook Form validate OK → gọi onSubmit(data)
```

**Trong `onSubmit()` (NewPost.js):**

```
1. JSON.stringify(data)           → chuyển form data thành JSON string
2. fetch POST /api/post           → gửi lên backend
3a. Nếu response.ok:
      setNewPost("Post created successfully!")  → hiển thị thông báo thành công
3b. Nếu network error:
      setNewPost("Post created failed!")        → hiển thị thông báo thất bại
```

**Điểm khác biệt quan trọng so với phiên bản cũ:**
- **Không có `navigate()`** sau khi tạo thành công — người dùng ở lại trang NewPost, chỉ thấy dòng chữ "Post created successfully!".
- Không có `reset()` form — các ô input giữ nguyên giá trị đã nhập.
- Không kiểm tra `response.ok` trước khi parse JSON response.

---

### 3.3. Bài viết mới được lưu ở đâu?

Khi backend nhận `POST /api/post`:

```js
BlogPosts.BlogPosts.push(post);
```

Bài viết được **thêm vào cuối mảng** `BlogPosts.BlogPosts` trong RAM.

**So sánh với phiên bản cũ:**

| | Phiên bản cũ | Phiên bản mới |
|---|---|---|
| Thêm vào mảng | `.unshift()` — thêm đầu | `.push()` — thêm cuối |
| Validation | `normalizeSlug`, kiểm tra trùng slug, kiểm tra required | Không có — thêm thẳng vào mảng |
| HTTP status trả về | 201 Created | 200 OK |
| Dữ liệu trả về | `{ message, post }` | `{ message }` |

```
✅ Bài viết xuất hiện ngay trong GET /api/posts và GET /api/post/:slug
❌ Không được ghi vào file — server restart → MẤT
```

---

### 3.4. Tóm tắt luồng NewPost từ đầu đến cuối

```
Người dùng truy cập /newpost
    → ProtectedRoute kiểm tra user → OK (đã đăng nhập)
    → Render form NewPost.js

Điền: slug="bai-viet-hay", title="Bài Viết Hay", description="Nội dung..."
    → Bấm "Add New"
    → React Hook Form validate → hợp lệ
    → Gọi onSubmit()

onSubmit() gửi POST /api/post:
    Body: { slug: "bai-viet-hay", title: "Bài Viết Hay", description: "Nội dung..." }

Backend:
    → Tạo post object từ req.body
    → BlogPosts.BlogPosts.push(post)  ← LƯU VÀO ĐÂY (RAM, cuối mảng)
    → Trả về HTTP 200 + { message: "Posted successful" }

Frontend:
    → response.ok = true
    → setNewPost("Post created successfully!")
    → Hiển thị thông báo thành công ngay trên trang NewPost ✅
    → Người dùng ở lại trang NewPost (không navigate)
```
