import { useEffect, useState } from 'react';
import api from '../api';
import { errMsg } from '../utils/campus.js';

// Loads every facility and its bookings for one date.
export default function useDayAvailability(date) {
  const [facilities, setFacilities] = useState([]);
  const [avail, setAvail] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getFacilities()
      .then((list) => {
        setFacilities(list);
        if (!list.length) setLoading(false);
      })
      .catch((e) => {
        setError(errMsg(e));
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!facilities.length) return undefined;
    let live = true;
    setLoading(true);
    Promise.all(facilities.map((f) => api.getAvailability(f._id, date).then((a) => [f._id, a])))
      .then((rows) => {
        if (live) {
          setAvail(Object.fromEntries(rows));
          setLoading(false);
        }
      })
      .catch((e) => {
        if (live) {
          setError(errMsg(e));
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, [facilities, date]);

  return { facilities, avail, loading, error };
}
