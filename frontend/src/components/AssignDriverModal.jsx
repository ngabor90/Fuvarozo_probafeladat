import { useState, useEffect } from 'react';
import api from '../services/api';
import './AssignDriverModal.scss';

const AssignDriverModal = ({ job, onClose, onDriverAssigned }) => {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriverId, setSelectedDriverId] = useState(job.user_id || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/users?role=driver');
      setDrivers(response.data || []);
    } catch (err) {
      console.error('Hiba a fuvarozók betöltése közben:', err);
      setDrivers([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.put(`/jobs/${job.id}`, {
        user_id: selectedDriverId || null
      });
      onDriverAssigned();
    } catch (err) {
      setError(err.response?.data?.message || 'Hiba történt a futár hozzárendelése közben');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalContent" onClick={(e) => e.stopPropagation()}>
        <h2>Futár hozzárendelése</h2>

        <div className="jobInfo">
          <strong>Munka #{job.id}</strong>
          <div className="jobRoute">
            {job.pickup_address} → {job.delivery_address}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="formGroup">
            <label>Válassz futárt</label>
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="driverSelect"
            >
              <option value="">-- Nincs futár hozzárendelve --</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
                  {driver.vehicle && ` (${driver.vehicle.license_plate})`}
                </option>
              ))}
            </select>
          </div>

          {error && <div className="errorMessage">{error}</div>}

          <div className="buttonGroup">
            <button
              type="submit"
              disabled={loading}
              className="submitButton"
            >
              {loading ? 'Mentés...' : 'Hozzárendelés'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cancelButton"
            >
              Mégse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignDriverModal;