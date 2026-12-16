import { useEffect, useState } from "react";
import { authFetch } from "../api.js";
import "./Profile.css";
import BackButton from "./BackButton.jsx";

function Profile({ setPage, user, setUser, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    authFetch("/api/profile")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load profile");
        return response.json();
      })
      .then(setProfile)
      .catch(() => setError("Could not load profile"));
  }, []);

  async function saveProfile(event) {
    event.preventDefault();
    setError("");

    try {
      const response = await authFetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });

      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Could not save profile.");

      setProfile(data);
      setUser((previous) => ({ ...previous, name: data.name, bio: data.bio }));
      setDraft(null);
    } catch (err) {
      setError(err.message || "Could not save profile.");
    }
  }

  return (
    <div className="phone">
      <header className="add-header">
        {!draft && <BackButton setPage={setPage} to="home" />}
        <h1>{draft ? "Edit Profile" : "My Profile"}</h1>
      </header>

      <div className="profile">
        {profile?.image && <img src={profile.image} alt="Profile" />}
        {draft ? (
          <form onSubmit={saveProfile}>
            <label>
              Display name
              <input
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label>
              Bio
              <textarea
                rows={3}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              />
            </label>
            <button
              className="primary"
              type="submit"
              disabled={!draft.name.trim()}
            >
              Save
            </button>
            <button
              className="outline"
              type="button"
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <h2>{profile?.name || user?.name}</h2>
            {profile && <p>@{profile.username}</p>}
            <p>{profile?.email || user?.email}</p>
            <p>{profile?.bio}</p>
            <button
              className="outline"
              type="button"
              disabled={!profile}
              onClick={() =>
                setDraft({ name: profile.name, bio: profile.bio || "" })
              }
            >
              Edit Profile
            </button>
          </>
        )}

        {error && (
          <p className="add-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <button type="button" className="primary" onClick={onLogout}>
        Log out
      </button>
    </div>
  );
}

export default Profile;
