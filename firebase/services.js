// /firebase/services.js
import { db } from './firebaseConfig';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

export const createTrip = async ({ userId, from, to, price, type, driverId, driverName, distance }) => {
  const docRef = await addDoc(collection(db, 'trips'), {
    userId,
    from,
    to,
    distance,
    price,
    type,
    driverId,
    driverName,
    status: 'requested',
    createdAt: serverTimestamp(),
  });
  return docRef.id; // tripId
};
