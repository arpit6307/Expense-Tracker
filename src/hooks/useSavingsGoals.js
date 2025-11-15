import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore'; 
import { useAuth } from '../context/AuthContext';

const useSavingsGoals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return; 

    setLoading(true);
    const collectionRef = collection(db, 'savings_goals'); // Naya collection

    const q = query(
      collectionRef, 
      where("userId", "==", currentUser.uid),
      orderBy("createdAt", "desc") // Naye goals upar dikhayein
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents = [];
      querySnapshot.forEach((doc) => {
        documents.push({ ...doc.data(), id: doc.id }); 
      });
      
      setGoals(documents);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching savings goals: ", error);
      setLoading(false);
    });

    return () => unsubscribe(); 

  }, [currentUser]); 

  return { goals, loading };
};

export default useSavingsGoals;