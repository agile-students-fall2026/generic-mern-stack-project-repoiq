import "./RepositoryDetails.css";
import BackButton from "./BackButton.jsx";
import NavBar from "./NavBar.jsx";
import { useState, useEffect } from "react";
import { authFetch } from "../api.js";

function RepositoryDetails({
  setPage,
  selectedRepo,
  repoBack,
  startAnalysis,
  removeCompletedRepository,
}) {
  const [repo, setRepo] = useState(null);

  useEffect(() => {
    if (!selectedRepo?.id) return;

    authFetch(`/api/repositories/${selectedRepo.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Could not load repository");
        return res.json();
      })
      .then((data) => setRepo(data))
      .catch((err) => console.error(err));
  }, [selectedRepo?.id]);

  const updated = repo?.updated || selectedRepo?.updated;

  return (
    <div className="repository-details">
      <header className="add-header">
        <BackButton setPage={setPage} to={repoBack} />
        <h1>Repository Details</h1>
      </header>
      <h3>{repo?.name || selectedRepo?.name || "No repository selected"}</h3>
      <div className="list-item">
        <p>Language: {repo?.language || selectedRepo?.language || "Unknown"}</p>
        <p>
          Last updated:{" "}
          {updated ? new Date(updated).toLocaleDateString() : "Not specified"}
        </p>
        <p>
          Analysis status: {repo?.status || selectedRepo?.status || "Unknown"}
        </p>
      </div>
      <div>
        <button
          className="outline"
          type="button"
          onClick={() => setPage("map")}
        >
          View Code Map
        </button>

        <button
          className="outline"
          type="button"
          onClick={() => setPage("analysis-results")}
        >
          View Analysis Results
        </button>

        <button
          className="outline"
          type="button"
          onClick={() => {
            if (selectedRepo?.url) {
              startAnalysis(selectedRepo.url);
            } else {
              setPage("add-repository");
            }
          }}
        >
          Re-Analyze
        </button>
        <button
          className="outline"
          type="button"
          onClick={() => setPage("searchresult")}
        >
          Search Repository
        </button>
        <button
          className="outline remove-repository"
          type="button"
          onClick={() => {
            if (window.confirm(`Remove ${selectedRepo.name} from RepoIQ?`)) {
              removeCompletedRepository(selectedRepo.id);
            }
          }}
        >
          Remove Repository
        </button>
      </div>
      <p>
        {repo?.description ||
          selectedRepo?.description ||
          "No description provided."}
      </p>
      <NavBar setPage={setPage} />
    </div>
  );
}

export default RepositoryDetails;
