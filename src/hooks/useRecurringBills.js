// src/hooks/useRecurringBills.js
// (This logic is based on what's already in your Profile.jsx)

import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const useRecurringBills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    const q = query(
      collection(db, 'recurring_bills'), 
      where("userId", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents = [];
      querySnapshot.forEach((doc) => {
        documents.push({ ...doc.data(), id: doc.id });
      });
      // Sort by due date (earliest first)
      setBills(documents.sort((a, b) => a.dueDate - b.dueDate));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching bills: ", error); 
      setLoading(false);
    });

    return () => unsubscribe(); 

  }, [currentUser]); 

  return { bills, loadingBills: loading };
};

export default useRecurringBills;