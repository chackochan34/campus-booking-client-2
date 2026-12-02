import { useEffect, useState } from 'react';
import api from '../api';
import FacilityGroups from '../components/FacilityGroups.jsx';
import { errMsg } from '../utils/campus.js';

export default function Facilities() {
  const [facilities, setFacilities] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.getFacilities().then(setFacilities).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <div className="narrow">
      <h1>Campus facilities</h1>
      <p className="muted lead">Every space that can be booked, with its capacity and equipment.</p>
      {error && <p className="alert" role="alert">{error}</p>}
      {facilities === null && !error && <p className="muted">Loading</p>}
      {facilities && <FacilityGroups facilities={facilities} />}
    </div>
  );
}
