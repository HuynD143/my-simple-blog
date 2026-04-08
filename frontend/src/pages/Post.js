import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE } from "../config";

export default function Post() {
  const { slug } = useParams();
  const [post, setPost] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/post/` + slug);
        const result = await response.json();
        setPost(result);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [slug]);

  const { title, description } = post;
  return (
    <div>
      <h3>{title}</h3>
      <p>{description}</p>
      <Link className="back-link" to="/posts">← Back to posts</Link>
    </div>
  );
}
