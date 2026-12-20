import "./dashboard/SubjectCards.css";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";
import "./dashboard/SubjectActions.css";
import { useNavigate } from "react-router-dom";
import cipherLogo from "../assets/cipher-logo.webp";

const API_URL = "http://localhost:5000/api";

function Dashboard() {
  const { user, token, logout } = useAuth();

  const [search, setSearch] = useState("");

  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [subjectsError, setSubjectsError] = useState("");

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [creatingSubject, setCreatingSubject] = useState(false);
  const [createError, setCreateError] = useState("");

  const firstName = user?.name?.split(" ")[0] || "Student";

  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  const [renameSubject, setRenameSubject] = useState(null);
  const [renameName, setRenameName] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [renameError, setRenameError] = useState("");

  const [deleteSubject, setDeleteSubject] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const navigate = useNavigate();

  const handleRenameSubject = async (event) => {
    event.preventDefault();

    const trimmedName = renameName.trim();

    if (!trimmedName) {
      setRenameError("Please enter a subject name.");
      return;
    }

    setRenaming(true);
    setRenameError("");

    try {
      const response = await fetch(`${API_URL}/subjects/${renameSubject._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: trimmedName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to rename subject.");
      }

      setSubjects((previous) =>
        previous.map((subject) =>
          subject._id === renameSubject._id ? data.subject : subject,
        ),
      );

      setRenameSubject(null);
      setRenameName("");
    } catch (error) {
      console.error("Rename subject error:", error);
      setRenameError(error.message || "Unable to rename subject.");
    } finally {
      setRenaming(false);
    }
  };

  const handleDeleteSubject = async () => {
    if (!deleteSubject) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch(`${API_URL}/subjects/${deleteSubject._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete subject.");
      }

      setSubjects((previous) =>
        previous.filter((subject) => subject._id !== deleteSubject._id),
      );

      setDeleteSubject(null);
    } catch (error) {
      console.error("Delete subject error:", error);
      setDeleteError(error.message || "Unable to delete subject.");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const fetchSubjects = async () => {
      setLoadingSubjects(true);
      setSubjectsError("");

      try {
        const response = await fetch(`${API_URL}/subjects`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load subjects.");
        }

        setSubjects(data.subjects || []);
      } catch (error) {
        console.error("Fetch subjects error:", error);
        setSubjectsError(error.message);
      } finally {
        setLoadingSubjects(false);
      }
    };

    if (token) {
      fetchSubjects();
    } else {
      setLoadingSubjects(false);
      setSubjectsError("Authentication token not found. Please sign in again.");
    }
  }, [token]);

  const filteredSubjects = subjects.filter((subject) =>
    subject.name.toLowerCase().includes(search.toLowerCase()),
  );

  const openSubjectModal = () => {
    setSubjectName("");
    setCreateError("");
    setShowSubjectModal(true);
  };

  const closeSubjectModal = () => {
    if (creatingSubject) return;

    setShowSubjectModal(false);
    setSubjectName("");
    setCreateError("");
  };

  const handleCreateSubject = async (event) => {
    event.preventDefault();

    const trimmedName = subjectName.trim();

    if (!trimmedName) {
      setCreateError("Please enter a subject name.");
      return;
    }

    setCreatingSubject(true);
    setCreateError("");

    try {
      const response = await fetch(`${API_URL}/subjects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: trimmedName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create subject.");
      }

      setSubjects((previous) => [data.subject, ...previous]);
      setSearch("");
      setShowSubjectModal(false);
      setSubjectName("");
    } catch (error) {
      console.error("Create subject error:", error);
      setCreateError(error.message || "Unable to create subject.");
    } finally {
      setCreatingSubject(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-background" />

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <img src={cipherLogo} alt="Cipher logo" className="brand-logo" />
          <span>Cipher</span>
        </div>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={logout}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5,21q-0.83,0-1.41-0.59T3,19V5Q3,4.17 3.59,3.59T5,3h7V5H5V19h7v2H5Zm11-4l-1.38-1.45L17.18,13H9V11h8.18L14.63,8.45L16,7l5,5l-5,5Z" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-search">
            <span className="search-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M19.6,21l-6.3-6.3q-0.75,0.6-1.72,0.95T9.5,16q-2.72,0-4.61-1.89Q3,12.23 3,9.5Q3,6.77 4.89,4.89T9.5,3t4.61,1.89T16,9.5q0,1.1-0.35,2.07T14.7,13.3L21,19.6L19.6,21ZM9.5,14q1.88,0 3.19-1.31T14,9.5T12.69,6.31T9.5,5T6.31,6.31T5,9.5t1.31,3.19T9.5,14Z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <button className="profile-avatar" title={user?.name || "Profile"}>
              {firstName.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-section">
            <h1>Welcome back, {firstName}!</h1>
            <p>Continue learning with your subjects and chats.</p>
          </div>

          {/* Subjects */}
          <section className="dashboard-section">
            <div className="section-heading">
              <h2>Your Subjects</h2>

              <button
                type="button"
                className="add-subject-button"
                onClick={openSubjectModal}
              >
                + Add Subject
              </button>
            </div>

            {loadingSubjects ? (
              <div className="empty-state">
                <p>Loading your subjects...</p>
              </div>
            ) : subjectsError ? (
              <div className="empty-state">
                <p>{subjectsError}</p>
                <button type="button" onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            ) : subjects.length === 0 ? (
              <div className="empty-state">
                <img
                  src={cipherLogo}
                  alt="Cipher logo"
                  className="empty-state-logo"
                />

                <h2>LET'S DIVE IN!</h2>

                <p>
                  Your learning journey starts here. Create your first subject,
                  upload your study materials, and start exploring your notes
                  with Cipher.
                </p>

                <button
                  className="create-first-subject"
                  type="button"
                  onClick={openSubjectModal}
                >
                  <span>+</span>
                  Create your first subject
                </button>

                <span className="empty-state-hint">
                  Your subjects and recent chats will appear here.
                </span>
              </div>
            ) : filteredSubjects.length === 0 ? (
              <div className="empty-state">
                <p>No subjects match "{search}".</p>
              </div>
            ) : (
              <div className="subject-grid">
                {filteredSubjects.map((subject) => (
                  <div className="subject-card" key={subject._id}>
                    <div className="subject-card-header">
                      <h3>{subject.name}</h3>

                      <div
                        className="subject-actions"
                        ref={openMenuId === subject._id ? menuRef : null}
                      >
                        <button
                          type="button"
                          className="subject-menu-button"
                          aria-label={`Actions for ${subject.name}`}
                          aria-expanded={openMenuId === subject._id}
                          onClick={() =>
                            setOpenMenuId((current) =>
                              current === subject._id ? null : subject._id,
                            )
                          }
                        >
                          ⋮
                        </button>

                        {openMenuId === subject._id && (
                          <div className="subject-dropdown">
                            <button
                              type="button"
                              onClick={() => {
                                setRenameSubject(subject);
                                setRenameName(subject.name);
                                setRenameError("");
                                setOpenMenuId(null);
                              }}
                            >
                              <span>✎</span> Rename
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setDeleteSubject(subject);
                                setDeleteError("");
                                setOpenMenuId(null);
                              }}
                            >
                              <span>⌫</span> Delete
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                navigate(`/subjects/${subject._id}/chats`);
                              }}
                            >
                              <span>☰</span> Chats
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <p>
                      Created {new Date(subject.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>

      {renameSubject && (
        <div
          className="rename-modal-overlay"
          onClick={() => {
            if (!renaming) setRenameSubject(null);
          }}
        >
          <div
            className="rename-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>Rename Subject</h2>
            <p>Enter a new name for this subject.</p>

            <form onSubmit={handleRenameSubject}>
              <input
                type="text"
                value={renameName}
                onChange={(event) => setRenameName(event.target.value)}
                placeholder="Subject name"
                autoFocus
                maxLength={60}
              />

              {renameError && <p className="rename-error">{renameError}</p>}

              <div className="rename-modal-actions">
                <button
                  type="button"
                  className="rename-cancel-btn"
                  onClick={() => setRenameSubject(null)}
                  disabled={renaming}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rename-save-btn"
                  disabled={renaming}
                >
                  {renaming ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteSubject && (
        <div
          className="rename-modal-overlay"
          onClick={() => {
            if (!deleting) setDeleteSubject(null);
          }}
        >
          <div
            className="rename-modal delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>Delete Subject?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteSubject.name}</strong>? This action cannot be
              undone.
            </p>

            {deleteError && <p className="rename-error">{deleteError}</p>}

            <div className="rename-modal-actions">
              <button
                type="button"
                className="rename-cancel-btn"
                onClick={() => setDeleteSubject(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={handleDeleteSubject}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Subject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Subject Modal */}
      {showSubjectModal && (
        <div
          className="subject-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeSubjectModal();
            }
          }}
        >
          <div
            className="subject-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="subject-modal-title"
          >
            <button
              className="subject-modal-close"
              type="button"
              onClick={closeSubjectModal}
              disabled={creatingSubject}
              aria-label="Close modal"
            >
              ×
            </button>

            <img
              src={cipherLogo}
              alt="Cipher logo"
              className="subject-modal-logo"
            />

            <h2 id="subject-modal-title">Create a Subject</h2>

            <p className="subject-modal-description">
              Give your learning space a name to get started.
            </p>

            <form onSubmit={handleCreateSubject}>
              <label htmlFor="subject-name">Subject Name</label>

              <input
                id="subject-name"
                type="text"
                placeholder="e.g. Data Structures and Algorithms"
                value={subjectName}
                onChange={(event) => {
                  setSubjectName(event.target.value);
                  if (createError) setCreateError("");
                }}
                maxLength={80}
                autoFocus
                disabled={creatingSubject}
              />

              {createError && (
                <p className="subject-modal-error">{createError}</p>
              )}

              <div className="subject-modal-actions">
                <button
                  type="button"
                  className="subject-cancel-button"
                  onClick={closeSubjectModal}
                  disabled={creatingSubject}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="subject-submit-button"
                  disabled={creatingSubject}
                >
                  {creatingSubject ? "Creating..." : "Create Subject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
