import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
// 1. 'orderBy' ko yahaan se hata dein
import { collection, query, where, onSnapshot } from 'firebase/firestore'; 
import { useAuth } from '../context/AuthContext';

const useFirestore = (collectionName) => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return; // Don't run if user is not logged in

    setLoading(true);
    let collectionRef = collection(db, collectionName);

    // 2. Query se 'orderBy' hata dein
    const q = query(
      collectionRef, 
      where("userId", "==", currentUser.uid)
      // orderBy("date", "desc") <-- YEH LINE ERROR DE RAHI THI
    );

    // 3. Set up the real-time listener
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents = [];
      querySnapshot.forEach((doc) => {
        documents.push({ ...doc.data(), id: doc.id }); 
      });

      // 4. Data ko JavaScript se sort karein (Date naye se purana)
      const sortedDocuments = documents.sort((a, b) => {
        // Date strings ko Date objects mein badal kar compare karein
        return new Date(b.date) - new Date(a.date);
      });
      
      setDocs(sortedDocuments); // Sorted data ko set karein
      setLoading(false);
    }, (error) => {
      console.error("Error fetching documents: ", error);
      setLoading(false);
    });

    // 5. Cleanup function
    return () => unsubscribe(); 

  }, [collectionName, currentUser]); 

  return { docs, loading };
};

export default useFirestore;