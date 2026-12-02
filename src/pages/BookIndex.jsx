import { useEffect, useState } from 'react';
import api from '../api';
import FacilityGroups from '../components/FacilityGroups.jsx';
import { errMsg } from '../utils/campus.js';

export default function BookIndex() {
  const [facilities, setFacilities] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.getFacilities().then(setFacilities).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <div className="narrow">
      <h1>Book a facility</h1>
      <p className="muted lead">Choose where. You will pick the date and time on the next screen.</p>
      {error && <p className="alert" role="alert">{error}</p>}
      {facilities === null && !error && <p className="muted">Loading</p>}
      {facilities && <FacilityGroups facilities={facilities} />}
    </div>
  );
}
