import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import AssignDriverModal from './AssignDriverModal';
import EditJobModal from './EditJobModal';
import './JobCard.scss';

const JobCard = ({ job, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState(job.status);
  const [loading, setLoading] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  const { isAdmin, isDriver } = useAuth();

  const statusLabels = {
    assigned: 'Kiosztva',
    in_progress: 'Folyamatban',
    completed: 'Elvégezve',
    failed: 'Sikertelen'
  };

  const handleStatusUpdate = async () => {
    try {
      setLoading(true);
      await api.patch(`/jobs/${job.id}/status`, { status });
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      alert('Hiba történt a státusz frissítése közben');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Biztosan törölni szeretnéd ezt a munkát?')) {
      return;
    }

    try {
      setLoading(true);
      await api.delete(`/jobs/${job.id}`);
      onDelete();
    } catch (error) {
      alert('Hiba történt a törlés közben');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDriverAssigned = () => {
    setShowAssignModal(false);
    onUpdate();
  };

  const handleJobUpdated = () => {
    setShowEditModal(false);
    onUpdate();
  };

  return (
    <>
      <div className={`jobCard status-${job.status}`}>
        {/* Státusz badge */}
        <div className={`statusBadge status-${job.status}`}>
          {statusLabels[job.status]}
        </div>

        {/* Munka ID */}
        <div className="jobId">Munka #{job.id}</div>

        {/* Címek */}
        <div className="addresses">
          <div className="addressItem">
            <strong>Kiindulás:</strong>
            <div className="addressText">{job.pickup_address}</div>
          </div>
          <div className="addressItem">
            <strong>Érkezés:</strong>
            <div className="addressText">{job.delivery_address}</div>
          </div>
        </div>

        {/* Címzett adatok */}
        <div className="recipientInfo">
          <div>
            <strong>Címzett:</strong> {job.recipient_name}
          </div>
          <div>
            <strong>Telefon:</strong> {job.recipient_phone}
          </div>
        </div>

        {/* Fuvarozó */}
        <div className={`driverInfo ${!job.user ? 'noDriver' : ''}`}>
          {job.user ? (
            <>
              <strong>Fuvarozó:</strong> {job.user.name}
              {job.user.vehicle && (
                <div className="vehicleDetails">
                  {job.user.vehicle.brand} {job.user.vehicle.model} ({job.user.vehicle.license_plate})
                </div>
              )}
            </>
          ) : (
            <div className="noDriverText">
              ⚠️ Nincs hozzárendelve fuvarozó
            </div>
          )}
        </div>

        {/* Admin akciók - Futár hozzárendelése és Szerkesztés */}
        {isAdmin() && (
          <div className="adminActions">
            <button
              onClick={() => setShowAssignModal(true)}
              className="assignDriverButton"
            >
              {job.user ? 'Futár módosítása' : 'Futár hozzárendelése'}
            </button>
            <button
              onClick={() => setShowEditModal(true)}
              className="editJobButton"
            >
              Munka szerkesztése
            </button>
          </div>
        )}

        {/* Státusz módosítás */}
        {(isAdmin() || (isDriver() && job.user_id)) && (
          <div className="statusActions">
            {isEditing ? (
              <div className="editForm">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="statusSelect"
                >
                  <option value="assigned">Kiosztva</option>
                  <option value="in_progress">Folyamatban</option>
                  <option value="completed">Elvégezve</option>
                  <option value="failed">Sikertelen</option>
                </select>
                <div className="buttonGroup">
                  <button
                    onClick={handleStatusUpdate}
                    disabled={loading}
                    className="saveButton"
                  >
                    Mentés
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setStatus(job.status);
                    }}
                    className="cancelButton"
                  >
                    Mégse
                  </button>
                </div>
              </div>
            ) : (
              <div className="viewButtons">
                <button onClick={() => setIsEditing(true)} className="editButton">
                  Státusz módosítása
                </button>
                {isAdmin() && (
                  <button
                    onClick={handleDelete}
                    disabled={loading}
                    className="deleteButton"
                  >
                    🗑️
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Assign Driver Modal */}
      {showAssignModal && (
        <AssignDriverModal
          job={job}
          onClose={() => setShowAssignModal(false)}
          onDriverAssigned={handleDriverAssigned}
        />
      )}

      {/* Edit Job Modal */}
      {showEditModal && (
        <EditJobModal
          job={job}
          onClose={() => setShowEditModal(false)}
          onJobUpdated={handleJobUpdated}
        />
      )}
    </>
  );
};

export default JobCard;