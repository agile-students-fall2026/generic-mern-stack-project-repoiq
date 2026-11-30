function EmptyState({ setPage }) {
  return (
    <div className="empty-state list-item">
      <h2>No Repositories Yet</h2>
      <p>Add your first repository to get started.</p>
      <button className="primary" onClick={() => setPage("add-repository")}>
        Add Repository
      </button>
    </div>
  );
}

export default EmptyState;