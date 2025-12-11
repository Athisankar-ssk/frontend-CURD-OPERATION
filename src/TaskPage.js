import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function TaskPage() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  // user and token stored at login
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadTasks();
    // eslint-disable-next-line
  }, []);

  // helper to attach auth header
  const authHeaders = () => ({ headers: { Authorization: `Bearer ${token}` } });

  const loadTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/tasks", authHeaders());
      setTasks(res.data || []);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to load tasks");
      if (err.response?.status === 401) {
        // token invalid/expired -> logout
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!text.trim()) return;
    try {
      setSaving(true);
      const res = await axios.post("http://localhost:5000/api/tasks", { text: text.trim() }, authHeaders());
      setText("");
      // push returned task to state (it's owned by this user)
      setTasks(prev => [res.data, ...prev]);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to add task");
    } finally {
      setSaving(false);
    }
  };

  const updateTask = async () => {
    if (!text.trim() || !editId) return;
    try {
      setSaving(true);
      const res = await axios.put(`http://localhost:5000/api/tasks/${editId}`, { text: text.trim() }, authHeaders());
      setText("");
      setEditId(null);
      // update list
      setTasks(prev => prev.map(t => (t._id === res.data._id ? res.data : t)));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to update task");
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, authHeaders());
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to delete task");
    }
  };

  const startEdit = (t) => {
    setEditId(t._id);
    setText(t.text);
  };

  const cancelEdit = () => {
    setEditId(null);
    setText("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Task Manager</h1>
          <div style={styles.subtitle}>Welcome back{user?.name ? `, ${user.name}` : ""} 👋</div>
        </div>

        <div style={styles.headerRight}>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.formRow}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a task (e.g. Buy groceries)"
              style={styles.input}
            />

            <div style={{ display: "flex", gap: 8 }}>
              {editId ? (
                <>
                  <button
                    onClick={updateTask}
                    disabled={!text.trim() || saving}
                    style={{ ...styles.btn, ...styles.primary }}
                  >
                    {saving ? "Saving..." : "Update"}
                  </button>
                  <button onClick={cancelEdit} style={{ ...styles.btn, ...styles.ghost }}>
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={addTask}
                  disabled={!text.trim() || saving}
                  style={{ ...styles.btn, ...styles.primary }}
                >
                  {saving ? "Adding..." : "Add Task"}
                </button>
              )}
            </div>
          </div>

          <div style={styles.divider} />

          {loading ? (
            <div style={styles.center}>Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>🗒️</div>
              <div>No tasks yet — add your first task above.</div>
            </div>
          ) : (
            <ul style={styles.list}>
              {tasks.map((t) => (
                <li key={t._id} style={styles.listItem}>
                  <div style={styles.taskText}>{t.text}</div>

                  <div style={styles.actions}>
                    <button onClick={() => startEdit(t)} style={{ ...styles.iconBtn }}>
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteTask(t._id)}
                      style={{ ...styles.iconBtn, ...styles.deleteBtn }}
                    >
                      🗑️
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* Styles (same as previous) */
const styles = {
  page: { minHeight: "100vh", background: "#f5f7fb", padding: "24px 16px", fontFamily: "Inter, Roboto, Arial, sans-serif", color: "#102a43" },
  header: { maxWidth: 960, margin: "0 auto 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerRight: { display: "flex", alignItems: "center", gap: 12 },
  h1: { margin: 0, fontSize: 22 },
  subtitle: { color: "#425466", fontSize: 13, marginTop: 4 },
  container: { maxWidth: 960, margin: "0 auto", display: "grid", gap: 16 },
  card: { background: "#fff", borderRadius: 12, padding: 20, boxShadow: "0 6px 18px rgba(16, 40, 67, 0.08)" },
  formRow: { display: "flex", gap: 12, alignItems: "center" },
  input: { flex: 1, padding: "12px 14px", borderRadius: 10, border: "1px solid #e6eef8", outline: "none", fontSize: 15 },
  btn: { padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 14 },
  primary: { background: "#0b76ff", color: "#fff", boxShadow: "0 6px 12px rgba(11,118,255,0.12)" },
  ghost: { background: "#f1f5f9", color: "#0b2944" },
  divider: { height: 1, background: "#f1f5f9", margin: "14px 0" },
  center: { padding: 24, textAlign: "center", color: "#6b7c93" },
  empty: { display: "flex", gap: 12, alignItems: "center", padding: 24, color: "#6b7c93" },
  emptyIcon: { fontSize: 24, background: "#f0f8ff", padding: 8, borderRadius: 8 },
  list: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 },
  listItem: { display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: 10, padding: "10px 12px", background: "#fbfdff", border: "1px solid #eef6ff" },
  taskText: { fontSize: 15, color: "#102a43", maxWidth: "78%", wordBreak: "break-word" },
  actions: { display: "flex", gap: 8 },
  iconBtn: { padding: 8, borderRadius: 8, border: "none", cursor: "pointer", background: "transparent", fontSize: 15 },
  deleteBtn: { color: "#d93d3d" },
  logoutBtn: { padding: "8px 12px", background: "#ff7a59", color: "#fff", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14 }
};

export default TaskPage;
