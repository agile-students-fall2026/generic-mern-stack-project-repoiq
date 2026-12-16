import { useState, useEffect, useRef } from "react";
import { authFetch } from "./api.js";
import AnalysisProgress from "./features/AnalysisProgress.jsx";
import AnalysisComplete from "./features/AnalysisComplete.jsx";
import InteractiveMap from "./features/InteractiveMap.jsx";
import SearchResults from "./features/SearchResults.jsx";
import SearchResultsDetails from "./features/SearchResultDetails.jsx";
import ComponentDetails from "./features/ComponentDetails.jsx";
import DependencyDetails from "./features/DependencyDetails.jsx";
import Welcome from "./features/welcome.jsx";
import Login from "./features/login.jsx";
import Signup from "./features/signup.jsx";
import Home from "./features/Home.jsx";
import AddRepository from "./features/AddRepository.jsx";
import Repositories from "./features/Repositories.jsx";
import RepositoryDetails from "./features/RepositoryDetails.jsx";
import AnalysisResults from "./features/AnalysisResults.jsx";
import Profile from "./features/Profile.jsx";
import ForgotPassword from "./features/ForgotPassword.jsx";

function makeProgressId() {
  if (crypto.randomUUID) return crypto.randomUUID();

  // Fallback for plain http:// pages, where randomUUID doesn't exist.
  // getRandomValues works on any page.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // mark as UUID version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // mark as standard UUID variant
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function App() {
  const [user, setUser] = useState(() => {
    const token = sessionStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") return null;
    try {
      return JSON.parse(sessionStorage.getItem("user"));
    } catch {
      return null;
    }
  });
  const [repositories, setRepositories] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [selectedRepo, setSelectedRepo] = useState(() => {
    const savedId = sessionStorage.getItem("selectedRepoId");
    return savedId ? { id: Number(savedId) } : null;
  });
  const [removedRepos, setRemovedRepos] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [analysisUrl, setAnalysisUrl] = useState("");
  const [step, setStep] = useState(0);
  const [analysisError, setAnalysisError] = useState("");
  const [selectedComponent, setSelectedComponent] = useState({});
  const activeAnalysis =
    analysis?.repository?.id === selectedRepo?.id ? analysis : null;
  const [page, setPage] = useState(() => (user ? "home" : "welcome"));

  useEffect(() => {
    if (user) {
      sessionStorage.setItem("user", JSON.stringify(user));
    } else {
      sessionStorage.removeItem("user");
    }
  }, [user]);

  function handleLogout() {
    stopAnalysis();

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("selectedRepoId");

    setUser(null);
    setRepositories([]);
    setSelectedRepo(null);
    setAnalysis(null);
    setSelectedResult(null);
    setSelectedComponent({});
    setRemovedRepos([]);
    setRepoSearch("");
    setAnalysisUrl("");
    setAnalysisError("");
    setStep(0);
    setPage("welcome");
  }
  useEffect(() => {
    function onSessionExpired() {
      handleLogout();
      setPage("login");
    }

    window.addEventListener("session-expired", onSessionExpired);

    return () => {
      window.removeEventListener("session-expired", onSessionExpired);
    };
  });

  function removeRepository(name) {
    setRemovedRepos((prev) => [...prev, name]);
  }
  async function removeCompletedRepository(id) {
    try {
      const response = await authFetch(`/api/repositories/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();

      setRepositories((previous) => previous.filter((repo) => repo.id !== id));
      setSelectedRepo(null);
      setAnalysis(null);
      setPage("home");
    } catch (error) {
      if (error.name === "AbortError") return;

      window.alert("Couldn't remove the repository. Please try again.");
    }
  }
  const [repoSearch, setRepoSearch] = useState("");
  const [repoBack, setRepoBack] = useState("home");
  function addRepository(url) {
    setRepositories([...repositories, url]);
  }
  const currentRun = useRef(null);

  function stopAnalysis() {
    const run = currentRun.current;
    currentRun.current = null;
    if (!run) return;

    clearInterval(run.timer);
    run.controller.abort();
  }

  function leaveAnalysis(nextPage) {
    stopAnalysis();
    setPage(nextPage);
  }

  function cancelAnalysis() {
    stopAnalysis();
    setAnalysisError("Analysis cancelled.");
    setPage("analysis-error");
  }

  async function startAnalysis(url) {
    stopAnalysis();
    setAnalysisUrl(url);
    setAnalysisError("");
    setPage("progress");

    const progressId = makeProgressId();
    setStep(0);

    const run = { controller: new AbortController() };
    currentRun.current = run;
    const signal = run.controller.signal;

    run.timer = setInterval(async function () {
      try {
        const response = await authFetch(
          `/api/analysis-progress/${progressId}`,
          {
            signal,
          },
        );

        if (response.ok) {
          const data = await response.json();

          if (currentRun.current === run) {
            setStep((previous) => Math.max(previous, data.step));
          }
        }
      } catch {}
    }, 500);
    try {
      const response = await authFetch("/api/repositories/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url, progressId }),
        signal,
      });
      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("Analysis failed. Please try again.");
      }
      if (currentRun.current !== run) return;

      if (!response.ok || !data?.repository) {
        throw new Error(data?.error || "Analysis failed");
      }
      setRepositories((previous) => [
        ...previous.filter((repo) => repo.id !== data.repository.id),
        data.repository,
      ]);

      setAnalysis(data);
      setSelectedRepo(data.repository);
      setPage("complete");
    } catch (error) {
      if (signal.aborted) return;
      setAnalysisError(error.message);
      setPage("analysis-error");
    } finally {
      if (currentRun.current === run) stopAnalysis();
    }
  }
  useEffect(() => {
    if (!user || !sessionStorage.getItem("token")) return;

    const controller = new AbortController();

    authFetch("/api/repositories", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Could not load repositories");
        return res.json();
      })
      .then((data) => setRepositories(data))
      .catch((error) => {
        if (error.name !== "AbortError") console.error(error);
      });

    return () => controller.abort();
  }, [user]);

  const selectedRepoId = selectedRepo?.id;

  useEffect(() => {
    if (!selectedRepoId) {
      sessionStorage.removeItem("selectedRepoId");
      return;
    }

    sessionStorage.setItem("selectedRepoId", String(selectedRepoId));
    const controller = new AbortController();

    async function loadAnalysis() {
      const response = await authFetch(
        `/api/repositories/${selectedRepoId}/analysis`,
        { signal: controller.signal },
      );

      if (response.status === 404) {
        setAnalysis(null);
        return;
      }

      if (!response.ok) {
        throw new Error("Bad response");
      }

      const data = await response.json();

      if (!controller.signal.aborted) {
        setAnalysis(data);
      }
    }

    loadAnalysis().catch((error) => {
      if (error.name !== "AbortError") {
        console.error(error);
      }
    });

    return () => controller.abort();
  }, [selectedRepoId]);

  if (page === "welcome") {
    return <Welcome setPage={setPage} />;
  }

  if (page === "login") {
    return <Login setPage={setPage} setUser={setUser} />;
  }
  if (page === "signup") {
    return (
      <Signup
        setPage={setPage}
        setUser={setUser}
        setRepositories={setRepositories}
      />
    );
  }
  if (page === "home") {
    return (
      <Home
        user={user}
        setPage={setPage}
        setSelectedRepo={setSelectedRepo}
        search={repoSearch}
        setSearch={setRepoSearch}
        setRepoBack={setRepoBack}
        removedRepos={removedRepos}
        repositories={repositories}
      />
    );
  }

  if (page === "repositories") {
    return (
      <Repositories
        setPage={setPage}
        setSelectedRepo={setSelectedRepo}
        setRepoBack={setRepoBack}
        search={repoSearch}
        setSearch={setRepoSearch}
        removedRepos={removedRepos}
        repositories={repositories}
      />
    );
  }

  if (page === "add-repository" || page === "edit-repository-url") {
    return (
      <AddRepository
        setPage={setPage}
        startAnalysis={startAnalysis}
        key={page}
        initialUrl={page === "edit-repository-url" ? analysisUrl : ""}
        onRepositoryAdded={(repo) => {
          setRepositories((previous) => [...previous, repo]);
          setSelectedRepo(repo);
        }}
      />
    );
  }

  if (page === "map" || page === "map-highlight") {
    return (
      <InteractiveMap
        key={selectedRepo?.id ?? "none"}
        repositories={repositories}
        onSelectRepository={(repo) => {
          setSelectedRepo(repo);
          setSelectedResult(null);
          setPage("map");
        }}
        setPage={setPage}
        selectedRepo={selectedRepo}
        analysis={activeAnalysis}
        highlightedResult={
          page === "map-highlight" && activeAnalysis ? selectedResult : null
        }
        onViewComponent={(node) => {
          setSelectedComponent(node);
          setPage("componentdetails");
        }}
      />
    );
  }

  if (page === "progress" || page === "analysis-error") {
    return (
      <AnalysisProgress
        setPage={leaveAnalysis}
        url={analysisUrl}
        error={analysisError}
        cancelAnalysis={cancelAnalysis}
        startAnalysis={startAnalysis}
        step={step}
      />
    );
  }

  if (page === "complete") {
    return (
      <AnalysisComplete
        setPage={setPage}
        analysis={activeAnalysis}
        removeCompletedRepository={removeCompletedRepository}
      />
    );
  }

  if (page === "searchresult") {
    return (
      <SearchResults
        setPage={setPage}
        setSelectedResult={setSelectedResult}
        analysis={activeAnalysis}
        selectedRepo={selectedRepo}
      />
    );
  }

  if (page === "searchresultdetails") {
    return (
      <SearchResultsDetails
        setPage={setPage}
        result={selectedResult}
        repository={activeAnalysis?.repository}
      />
    );
  }

  if (page === "dependencydetails") {
    return (
      <DependencyDetails
        setPage={setPage}
        component={selectedComponent}
        analysis={activeAnalysis}
        onViewComponent={(file) => {
          setSelectedComponent(file);
          setPage("componentdetails");
        }}
      />
    );
  }

  if (page === "componentdetails") {
    return (
      <ComponentDetails
        setPage={setPage}
        component={selectedComponent}
        repository={activeAnalysis?.repository}
        analysis={activeAnalysis}
        onViewComponent={(file) => {
          setSelectedComponent(file);
          setPage("componentdetails");
        }}
      />
    );
  }
  if (page === "repository-details") {
    return (
      <RepositoryDetails
        setPage={setPage}
        selectedRepo={selectedRepo}
        repoBack={repoBack}
        startAnalysis={startAnalysis}
        removeCompletedRepository={removeCompletedRepository}
      />
    );
  }

  if (page === "analysis-results") {
    return (
      <AnalysisResults
        setPage={setPage}
        selectedRepo={selectedRepo}
        removeCompletedRepository={removeCompletedRepository}
        analysis={activeAnalysis}
        startAnalysis={startAnalysis}
      />
    );
  }

  if (page === "profile") {
    return (
      <Profile
        setPage={setPage}
        user={user}
        setUser={setUser}
        onLogout={handleLogout}
      />
    );
  }

  if (page === "forgot-password") {
    return <ForgotPassword setPage={setPage} />;
  }
}

export default App;
