// src/hooks/useLoginActivity.js

import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore'; 
import { useAuth } from '../context/AuthContext';

const useLoginActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return; 

    setLoading(true);
    const collectionRef = collection(db, 'login_activity'); // Naya collection

    const q = query(
      collectionRef, 
      where("userId", "==", currentUser.uid),
      orderBy("timestamp", "desc"), // Sabse naya login sabse upar
      limit(5) // Sirf pichle 5 login dikhayein
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents = [];
      querySnapshot.forEach((doc) => {
        documents.push({ ...doc.data(), id: doc.id }); 
      });
      
      setActivities(documents);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching login activities: ", error);
      setLoading(false);
    });

    return () => unsubscribe(); 

  }, [currentUser]); 

  return { activities, loadingActivities: loading };
};

export default useLoginActivity;