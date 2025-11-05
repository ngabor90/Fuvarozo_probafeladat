import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import JobCard from "./JobCard";
import CreateJobModal from "./CreateJobModal";
import "./JobList.scss";

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  const isFirstLoadRef = useRef(true); 

  const { isAdmin } = useAuth();

  const fetchJobs = useCallback(
    async (isFilter = false) => {
      try {
        if (isFilter) {
          setFiltering(true);
        } else {
          setLoading(true);
        }

        const params = statusFilter !== "all" ? { status: statusFilter } : {};
        const response = await api.get("/jobs", { params });
        setJobs(response.data);
        setError("");
      } catch (err) {
        setError("Hiba történt a munkák betöltése közben");
        console.error(err);
      } finally {
        setLoading(false);
        setFiltering(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    if (isFirstLoadRef.current) {
      // Első betöltés
      isFirstLoadRef.current = false;
      fetchJobs(false);
    } else {
      // Szűrés
      fetchJobs(true);
    }
  }, [statusFilter, fetchJobs]);

  const handleJobCreated = () => {
    setShowCreateModal(false);
    fetchJobs(true);
  };

  const handleJobUpdated = () => {
    fetchJobs(true);
  };

  const handleJobDeleted = () => {
    fetchJobs(true);
  };

  if (loading && jobs.length === 0) {
    return <div className="loading">Betöltés...</div>;
  }

  return (
    <div className="jobListContainer">
      {/* Header */}
      <div className="header">
        <h2>
          Munkák megjelenítése
          {filtering && (
            <span className="filteringIndicator"> - kis türelmet ⟳</span>
          )}
        </h2>

        <div className="controls">
          {/* Státusz szűrő */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="statusFilter"
            disabled={filtering}
          >
            <option value="all">Összes</option>
            <option value="assigned">Kiosztva</option>
            <option value="in_progress">Folyamatban</option>
            <option value="completed">Elvégezve</option>
            <option value="failed">Sikertelen</option>
          </select>

          {/* Új munka gomb (csak admin-nak) */}
          {isAdmin() && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="createButton"
            >
              + Új munka
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && <div className="errorMessage">{error}</div>}

      {/* Job List */}
      {jobs.length === 0 ? (
        <div className="emptyState">
          {filtering ? "Szűrés..." : "Nincs megjeleníthető munka"}
        </div>
      ) : (
        <div
          className="jobGrid"
          style={{ opacity: filtering ? 0.6 : 1, transition: "opacity 0.2s" }}
        >
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onUpdate={handleJobUpdated}
              onDelete={handleJobDeleted}
            />
          ))}
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateModal && (
        <CreateJobModal
          onClose={() => setShowCreateModal(false)}
          onJobCreated={handleJobCreated}
        />
      )}
    </div>
  );
};

export default JobList;
