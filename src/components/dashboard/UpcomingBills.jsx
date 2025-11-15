import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Alert, Spinner } from 'react-bootstrap';
import { CalendarCheck } from 'react-bootstrap-icons';

// Naya hook jo sirf 'recurring_bills' collection se data layega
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
      // Date ke hisab se sort karein
      setBills(documents.sort((a, b) => a.dueDate - b.dueDate));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching bills: ", error);
      setLoading(false);
    });

    return () => unsubscribe(); 

  }, [currentUser]); 

  return { bills, loading };
};


export default function UpcomingBills() {
  const { bills, loading } = useRecurringBills();
  const [upcoming, setUpcoming] = useState([]);

  useEffect(() => {
    const today = new Date().getDate(); // Aaj ki tarikh (jaise 9)
    const next7Days = (today + 7) % 31; // Agle 7 din

    const upcomingBills = bills.filter(bill => {
      const dueDate = parseInt(bill.dueDate);
      
      // Agar agle 7 din mahine ke andar hain (jaise 9 se 16)
      if (today < next7Days) {
        return dueDate >= today && dueDate <= next7Days;
      } 
      // Agar agle 7 din agle mahine mein ja rahe hain (jaise 28 se 4)
      else {
        return dueDate >= today || dueDate <= next7Days;
      }
    });

    setUpcoming(upcomingBills);
  }, [bills]);

  if (loading) {
    return (
      <div className="app-card">
        <div className="card-header">
          <h3 className="card-title">Upcoming Bills</h3>
        </div>
        <div className="card-content text-center">
          <Spinner animation="border" size="sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="app-card">
      <div className="card-header">
        <h3 className="card-title">Upcoming Bills</h3>
      </div>
      <div className="card-content">
        {bills.length === 0 ? (
          <Alert variant="info" className="m-0 text-center">
            No recurring bills added yet. Add some from your Profile!
          </Alert>
        ) : upcoming.length === 0 ? (
          <Alert variant="success" className="m-0 text-center">
            No bills due in the next 7 days.
          </Alert>
        ) : (
          <ul className="bill-list">
            {upcoming.map(bill => (
              <li key={bill.id} className="bill-item">
                <div className="bill-icon">
                  <CalendarCheck size={20} />
                </div>
                <div className="bill-info">
                  <span className="bill-title">{bill.title}</span>
                  <span className="bill-amount">₹{bill.amount}</span>
                </div>
                <span className="bill-due-date">
                  Due: {bill.dueDate}
                  {
                    (new Date().getDate() === parseInt(bill.dueDate)) ? " (Today)" : 
                    (parseInt(bill.dueDate) - new Date().getDate() === 1) ? " (Tomorrow)" :
                    ""
                  }
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}