import { useState } from "react";
import { KeyRound, Lock, Mail, User } from "lucide-react";
import BackButton from "./BackButton.jsx";
function Signup({ setPage, setUser, setRepositories }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [error, setError] = useState("");

  async function handleSignup(event) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          email: email,
          password: password,
          securityAnswer: securityAnswer,
        }),
      });
      const data = await response.json();

      if (response.ok && data.success && data.token && data.user) {
        sessionStorage.setItem("token", data.token);
        setRepositories([]);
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
    <form className="signup" onSubmit={handleSignup}>
      <header className="add-header">
        <BackButton setPage={setPage} to="welcome" />
        <h1>Create an account</h1>
      </header>

      <p className="intro">Join RepoIQ and start exploring any codebase.</p>

      <div className="signup-input-box">
        <User size={18} />
        <input
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="signup-input-box">
        <Mail size={18} />
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="signup-input-box">
        <Lock size={18} />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <p className="small">At least 8 characters with a number and a letter</p>

      <div className="signup-input-box">
        <Lock size={18} />
        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </div>

      <p className="small">
        Security question: What was the name of your first pet?
      </p>
      <div className="signup-input-box">
        <KeyRound size={18} />
        <input
          type="text"
          placeholder="Your answer"
          value={securityAnswer}
          onChange={(e) => setSecurityAnswer(e.target.value)}
        />
      </div>

      {error && <p className="add-error">{error}</p>}

      <button className="primary" type="submit">
        Sign Up
      </button>

      <p className="center">
        Already have an account?{" "}
        <button type="button" onClick={() => setPage("login")}>
          Log in
        </button>
      </p>
    </form>
  );
}

export default Signup;
