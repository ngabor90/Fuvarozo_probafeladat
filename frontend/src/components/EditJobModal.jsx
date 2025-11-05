import { useState } from 'react';
import api from '../services/api';
import './EditJobModal.scss';

const EditJobModal = ({ job, onClose, onJobUpdated }) => {
  const [formData, setFormData] = useState({
    pickup_address: job.pickup_address,
    delivery_address: job.delivery_address,
    recipient_name: job.recipient_name,
    recipient_phone: job.recipient_phone,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.put(`/jobs/${job.id}`, formData);
      onJobUpdated();
    } catch (err) {
      setError(err.response?.data?.message || 'Hiba történt a munka módosítása közben');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalContent editJobModal" onClick={(e) => e.stopPropagation()}>
        <h2>Munka szerkesztése</h2>

        <div className="jobInfo">
          <strong>Munka #{job.id}</strong>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="formGroup">
            <label>Kiindulási cím *</label>
            <input
              type="text"
              name="pickup_address"
              value={formData.pickup_address}
              onChange={handleChange}
              required
              className="formInput"
            />
          </div>

          <div className="formGroup">
            <label>Érkezési cím *</label>
            <input
              type="text"
              name="delivery_address"
              value={formData.delivery_address}
              onChange={handleChange}
              required
              className="formInput"
            />
          </div>

          <div className="formGroup">
            <label>Címzett neve *</label>
            <input
              type="text"
              name="recipient_name"
              value={formData.recipient_name}
              onChange={handleChange}
              required
              className="formInput"
            />
          </div>

          <div className="formGroup">
            <label>Címzett telefonszáma *</label>
            <input
              type="tel"
              name="recipient_phone"
              value={formData.recipient_phone}
              onChange={handleChange}
              required
              className="formInput"
            />
          </div>

          {error && <div className="errorMessage">{error}</div>}

          <div className="buttonGroup">
            <button
              type="submit"
              disabled={loading}
              className="submitButton"
            >
              {loading ? 'Mentés...' : 'Mentés'}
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

export default EditJobModal;