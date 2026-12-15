import NavBar from "./NavBar.jsx";
import BackButton from "./BackButton.jsx";

function Repositories({
  setPage,
  setSelectedRepo,
  setRepoBack,
  removedRepos = [],
  search,
  setSearch,
  repositories = [],
}) {
  const visibleRepositories = repositories.filter(
    (repo) =>
      !removedRepos.includes(repo.name) &&
      repo.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="repositories">
      <header className="add-header">
        <BackButton setPage={setPage} to="home" />
        <h1>Repositories</h1>
      </header>

      <input
        type="text"
        placeholder="Search repositories..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {visibleRepositories.length === 0 ? (
        <>
          <h3>
            {search.trim() ? "No Matching Repositories" : "No Repositories Yet"}
          </h3>
          <p className="intro">
            {search.trim()
              ? "Try searching for a different repository."
              : "Add your first repository to get started."}
          </p>
        </>
      ) : (
        <ul>
          {visibleRepositories.map((repo) => (
            <li
              key={repo.id}
              className="list-item"
              onClick={() => {
                setSelectedRepo(repo);
                setRepoBack("repositories");
                setPage("repository-details");
              }}
            >
              <p>{repo.name}</p>
              <p className="small">
                updated {new Date(repo.updated).toLocaleDateString()} ·{" "}
                {repo.language}
              </p>
            </li>
          ))}
        </ul>
      )}

      <button className="primary" onClick={() => setPage("add-repository")}>
        + Add Repository
      </button>

      <NavBar setPage={setPage} />
    </div>
  );
}

export default Repositories;
