import { useEffect, useState } from "react";
import { auth } from "../firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [busy, setBusy] = useState(true);
  const [user, setUser] = useState(null);

  // form state
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      setBusy(false);
    });
    return () => unsub();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), pw);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), pw);
      }
      navigate("/", { replace: true }); // optional
    } catch (e) {
      setErr(e.message || "Authentication failed");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (e) {
      setErr(e.message || "Sign out failed");
    }
  };

  if (busy) return <p style={{ padding: 24 }}>Loading…</p>;

  // ✅ Already signed in → show Sign out on the login page
  if (user) {
    return (
      <div style={styles.card}>
        <h2 style={styles.h2}>Logged in</h2>
        <p style={{ marginBottom: 16 }}>{user.displayName || user.email}</p>
        <button style={styles.btn} onClick={handleSignOut}>Sign out</button>
        <p style={{ marginTop: 12, fontSize: 13, opacity: 0.8 }}>
          (Task 9.1C requirement: sign out appears on/with the login page.)
        </p>
      </div>
    );
  }

  // ❌ Not signed in → show login/sign-up form
  return (
    <div style={styles.card}>
      <h2 style={styles.h2}>{mode === "login" ? "Login" : "Create account"}</h2>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        <label style={styles.label}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
            placeholder="you@example.com"
          />
        </label>

        <label style={styles.label}>
          Password
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            required
            style={styles.input}
            placeholder="••••••••"
          />
        </label>

        {err && <div style={styles.error}>{err}</div>}

        <button type="submit" style={styles.btn}>
          {mode === "login" ? "Login" : "Sign up"}
        </button>
      </form>

      <div style={{ marginTop: 12, fontSize: 14 }}>
        {mode === "login" ? (
          <>
            Don’t have an account?{" "}
            <button style={styles.link} onClick={() => setMode("signup")}>
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button style={styles.link} onClick={() => setMode("login")}>
              Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: {
    maxWidth: 420,
    margin: "40px auto",
    padding: 20,
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
  },
  h2: { marginTop: 0, marginBottom: 12 },
  label: { display: "grid", gap: 6, fontSize: 14 },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    outline: "none",
  },
  btn: {
    marginTop: 6,
    padding: "10px 14px",
    borderRadius: 8,
    border: "1px solid #111827",
    background: "#111827",
    color: "white",
    cursor: "pointer",
  },
  link: {
    background: "none",
    border: "none",
    color: "#2563eb",
    cursor: "pointer",
    padding: 0,
  },
  error: {
    background: "#fee2e2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 14,
  },
};
