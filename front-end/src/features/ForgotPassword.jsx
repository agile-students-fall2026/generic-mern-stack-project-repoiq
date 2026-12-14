import { useState } from "react";
import BackButton from "./BackButton.jsx";

function ForgotPassword({ setPage }) {
  const [email, setEmail] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isReset, setIsReset] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !securityAnswer.trim() || !newPassword) {
      setMessage("Please fill in all fields.");
      return;
    }

    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          securityAnswer: securityAnswer,
          newPassword: newPassword,
        }),
      });
      const data = await response.json();

      setMessage(data.message);
      if (data.success) {
        setIsReset(true);
      }
    } catch {
      setMessage("Couldn't reach the server. Please try again.");
    }
  }

  if (isReset) {
    return (
      <div>
        <h1>Password reset</h1>
        <p>{message}</p>
        <button className="primary" onClick={() => setPage("login")}>
          Back to log in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <header className="add-header">
        <BackButton setPage={setPage} to="login" />
        <h1>Forgot password</h1>
      </header>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <p className="small">
        Security question: What was the name of your first pet?
      </p>
      <input
        type="text"
        placeholder="Your answer"
        value={securityAnswer}
        onChange={(e) => setSecurityAnswer(e.target.value)}
      />
      <input
        type="password"
        placeholder="New password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <p className="small">At least 8 characters with a number and a letter</p>
      {message && <p className="add-error">{message}</p>}
      <button className="primary" type="submit">
        Reset password
      </button>
    </form>
  );
}

export default ForgotPassword;
