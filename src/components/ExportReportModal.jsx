// src/components/ExportReportModal.jsx - (NAYA ADVANCED PDF DESIGN)

import React, { useState } from 'react';
import { Modal, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- (FIX) Naya Currency Formatter (bina '₹' symbol ke) ---
// Yeh PDF mein alignment theek kar dega
const formatCurrency = (amount) => {
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Helper: Date Format
const formatISODate = (date) => new Date(date).toISOString().split('T')[0];

export default function ExportReportModal({ show, handleClose, transactions, user }) {
  const [startDate, setStartDate] = useState(formatISODate(new Date(new Date().setDate(1)))); // Mahine ka pehla din
  const [endDate, setEndDate] = useState(formatISODate(new Date())); // Aaj ka din
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Format date for PDF footer
  const getFormattedDateTime = () => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date().toLocaleDateString('en-IN', options);
  };

  const handleGeneratePdf = () => {
    setLoading(true);
    setError('');

    // 1. Filter transactions based on date range
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // Din ke aakhir tak

    const filteredTx = transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate >= start && txDate <= end;
    });

    if (filteredTx.length === 0) {
      setError('No transactions found for this date range.');
      setLoading(false);
      return;
    }

    // 2. Calculate totals for the filtered range
    let totalIncome = 0;
    let totalExpense = 0;
    filteredTx.forEach(tx => {
      if (tx.type === 'income') totalIncome += tx.amount;
      if (tx.type === 'expense') totalExpense += tx.amount;
    });
    const netSavings = totalIncome - totalExpense;

    // 3. Initialize PDF Document
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // --- (NAYA) Page Footer Function ---
    const addFooter = () => {
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text(
            `Page ${doc.internal.getCurrentPageInfo().pageNumber} of ${pageCount}`,
            pageWidth / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'center' }
        );
    };

    // --- (NAYA) Advanced Header ---
    doc.setFillColor(44, 62, 80); // Dark Blue/Gray
    doc.rect(0, 0, pageWidth, 30, 'F'); // Top banner
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255); // White text
    doc.text('Financial Report', pageWidth / 2, 20, { align: 'center' });

    // --- (NAYA) User Details ---
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50); // Dark Gray text
    doc.text(`User: ${user.displayName || user.email}`, 14, 42);
    doc.text(`Report Generated: ${getFormattedDateTime()}`, 14, 48);
    doc.text(`Date Range: ${startDate} to ${endDate}`, 14, 54);
    
    // Line separator
    doc.setLineWidth(0.5);
    doc.setDrawColor(220, 220, 220);
    doc.line(14, 58, pageWidth - 14, 58);

    // 5. Add Summary Table
    autoTable(doc, {
        startY: 65,
        head: [['Summary', 'Amount (INR)']],
        body: [
            ['Total Income', { content: formatCurrency(totalIncome), styles: { halign: 'right', fontStyle: 'bold', textColor: [22, 163, 74] } }],
            ['Total Expense', { content: formatCurrency(totalExpense), styles: { halign: 'right', fontStyle: 'bold', textColor: [220, 38, 38] } }],
            ['Net Savings', { content: formatCurrency(netSavings), styles: { halign: 'right', fontStyle: 'bold', textColor: [14, 165, 233] } }],
        ],
        theme: 'striped', // 'striped' is good for summaries
        headStyles: { fillColor: [52, 73, 94] },
        bodyStyles: { fontStyle: 'bold', fontSize: 11, cellPadding: 3 },
    });

    // 6. Add Full Transaction Table
    const tableColumn = ["Date", "Title", "Category", "Type", "Amount (INR)"];
    const tableRows = [];

    filteredTx.sort((a, b) => new Date(a.date) - new Date(b.date)); // Date se sort karein

    filteredTx.forEach(tx => {
      const txDate = new Date(tx.date);
      // Time ko bhi include karein
      const formattedDate = txDate.toLocaleDateString('en-GB', { 
          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
      });
      
      const amount = formatCurrency(tx.amount); // Sirf number
      
      const row = [
        formattedDate,
        tx.title,
        tx.category,
        tx.type.charAt(0).toUpperCase() + tx.type.slice(1), // Capitalize
        amount // Amount ko string ki tarah pass karein
      ];
      tableRows.push(row);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: doc.lastAutoTable.finalY + 15,
      theme: 'grid', // 'grid' zyada professional hai
      headStyles: { fillColor: [44, 62, 80] }, 
      styles: { fontSize: 9, cellPadding: 2.5 },
      columnStyles: {
        4: { halign: 'right' } // Amount ko right align karein
      },
      // --- (NAYA) Advanced Row Styling ---
      willDrawCell: (data) => {
        if (data.section === 'body') {
            const type = data.row.raw[3]; // 'Type' column
            if (type === 'Income') {
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(22, 163, 74); // Green
            } else if (type === 'Expense') {
                doc.setTextColor(220, 38, 38); // Red
            } else if (type === 'Savings') {
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(14, 165, 233); // Blue
            }
        }
      },
      didDrawCell: () => {
        // Colors ko reset karein
        doc.setTextColor(40, 40, 40);
        doc.setFont('helvetica', 'normal');
      },
      didDrawPage: (data) => {
            // Har naye page par footer add karein
            addFooter();
      }
    });
    
    // Pehle page par footer add karein
    addFooter();

    // 7. Save the PDF
    doc.save(`Expense_Report_${startDate}_to_${endDate}.pdf`);

    setLoading(false);
    handleClose();
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Export Transaction Report</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <p className="text-muted">Select the date range for your PDF report.</p>
        
        <Form>
          <Row>
            <Col>
              <Form.Group className="mb-3">
                <Form.Label>Start Date</Form.Label>
                <Form.Control 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col>
              <Form.Group className="mb-3">
                <Form.Label>End Date</Form.Label>
                <Form.Control 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Button variant="primary" className="w-100" onClick={handleGeneratePdf} disabled={loading}>
            {loading ? <Spinner as="span" animation="border" size="sm" /> : "Generate & Download PDF"}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}