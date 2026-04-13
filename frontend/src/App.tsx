import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";

type User = {
  id: number;
  name: string;
  email: string;
};

// Frontend talks directly to the Next.js API server.
const API_BASE = "http://localhost:3000/api/users";

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load all users from the API.
  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_BASE);
      if (!response.ok) {
        throw new Error("Failed to load users");
      }

      const data = (await response.json()) as User[];
      setUsers(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  // Create or update a user with the same form.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload = { name: name.trim(), email: email.trim() };
    if (!payload.name || !payload.email) {
      setError("Name and email are required");
      return;
    }

    const isEditing = editingId !== null;
    const url = isEditing ? `${API_BASE}/${editingId}` : API_BASE;
    const method = isEditing ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      setError("Request failed");
      return;
    }

    setName("");
    setEmail("");
    setEditingId(null);
    await loadUsers();
  }

  function startEdit(user: User) {
    setName(user.name);
    setEmail(user.email);
    setEditingId(user.id);
  }

  function cancelEdit() {
    setName("");
    setEmail("");
    setEditingId(null);
  }

  async function removeUser(id: number) {
    setError("");
    const response = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });

    if (!response.ok) {
      setError("Delete failed");
      return;
    }

    await loadUsers();
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Users CRUD</p>
        <h1>Simple users API demo</h1>
        <p className="subtitle">
          Add, edit, and delete users with a small TypeScript UI.
        </p>
      </header>

      <section className="panel">
        <h2>{editingId === null ? "Create user" : "Edit user"}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ada Lovelace"
            />
          </label>
          <label>
            Email
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ada@example.com"
            />
          </label>
          <div className="actions">
            <button type="submit">
              {editingId === null ? "Create" : "Save"}
            </button>
            {editingId !== null && (
              <button type="button" className="ghost" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Users list</h2>
          <button className="ghost" onClick={loadUsers} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
        <ul className="list">
          {users.map((user) => (
            <li key={user.id}>
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
              <div className="row-actions">
                <button className="ghost" onClick={() => startEdit(user)}>
                  Edit
                </button>
                <button className="danger" onClick={() => removeUser(user.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        {users.length === 0 && !loading && (
          <p className="empty">No users yet.</p>
        )}
      </section>
    </div>
  );
}

export default App;
