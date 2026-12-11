import { useState } from "react";
import BackButton from "./BackButton.jsx";

function Login({ setPage, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
      });
      const data = await response.json();

      if (response.ok && data.success && data.token && data.user) {
        sessionStorage.setItem("token", data.token);
        setUser(data.user);
        setPage("home");
      } else {
        setError(data.message);
      }
    } catch {
      setError("Couldn't reach the server. Please try again.");
    }
  }

  return (
    <form className="login" onSubmit={handleLogin}>
      <header className="add-header">
        <BackButton setPage={setPage} to="welcome" />
        <h1>Log in</h1>
      </header>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        type="button"
        className="forgot-password"
        onClick={() => setPage("forgot-password")}
      >
        Forgot password?
      </button>
      {error && <p className="add-error">{error}</p>}
      <button className="primary" type="submit">
        Log in
      </button>
      {/* <button className="outline" onClick={handleGitHubLogin}>
        Continue with GitHub
      </button> */}
      <p className="center signup-prompt">
        Don't have an account?{" "}
        <button type="button" onClick={() => setPage("signup")}>
          Sign up
        </button>
      </p>
    </form>
  );
}

export default Login;
