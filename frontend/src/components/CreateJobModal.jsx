import { useState, useEffect } from 'react';
import api from '../services/api';
import './CreateJobModal.scss';

const CreateJobModal = ({ onClose, onJobCreated }) => {
  const [formData, setFormData] = useState({
    pickup_address: '',
    delivery_address: '',
    recipient_name: '',
    recipient_phone: '',
    user_id: ''
  });
  const [drivers, setDrivers] = useState([]);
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
      await api.post('/jobs', {
        ...formData,
        user_id: formData.user_id || null
      });
      onJobCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Hiba történt a munka létrehozása közben');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modalOverlay">
      <div className="modalContent">
        <h2 className="modalTitle">Új munka létrehozása</h2>

        <form onSubmit={handleSubmit} className="form">
          <div className="formGroup">
            <label>Kiindulási cím *</label>
            <input
              type="text"
              name="pickup_address"
              value={formData.pickup_address}
              onChange={handleChange}
              required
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
            />
          </div>

          <div className="formGroup">
            <label>Fuvarozó (opcionális)</label>
            <select
              name="user_id"
              value={formData.user_id}
              onChange={handleChange}
            >
              <option value="">-- Válassz fuvarozót --</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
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
              {loading ? 'Létrehozás...' : 'Létrehozás'}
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

export default CreateJobModal;