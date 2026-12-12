import "./Welcome.css";
import logo from "../assets/logo.png";
import visualiser from "../assets/visualiser.png";

function Welcome({ setPage }) {
  return (
    <div className="welcome">
      <img src={logo} className="welcome-logo" alt="RepoIQ logo" />

      <h1>Understand any codebase faster</h1>

      <img
        src={visualiser}
        className="welcome-visualiser"
        alt="Map of files, functions, classes and APIs"
      />

      <button className="outline" onClick={() => setPage("signup")}>
        Get Started
      </button>

      <button className="primary" onClick={() => setPage("login")}>
        Log In
      </button>
    </div>
  );
}

export default Welcome;
