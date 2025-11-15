// src/pages/Reports.jsx - (FIXED)

import React, { useState, useMemo } from 'react';
import { Row, Col, Alert, Spinner, Accordion, ListGroup, Button } from 'react-bootstrap';
import useFirestore from '../hooks/useFirestore';
import { Line, Doughnut } from 'react-chartjs-2';
import Skeleton from 'react-loading-skeleton';
import {
  Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement,
  ArcElement, Title, Tooltip, Legend,
} from 'chart.js';
import { 
    BarChartLine, CashCoin, CreditCard, GraphDown, GraphUp, 
    ListStars, LightningChargeFill, CheckCircleFill, ExclamationTriangleFill,
    XCircle, Calendar3
} from 'react-bootstrap-icons';

// Nayi Libraries
import CalendarHeatmap from 'react-calendar-heatmap';
import { Tooltip as ReactTooltip } from 'react-tooltip'; 
import 'react-calendar-heatmap/dist/styles.css'; 
import 'react-tooltip/dist/react-tooltip.css'; 

// Chart.js Registration
ChartJS.register(
  CategoryScale, LinearScale, LineElement, PointElement,
  ArcElement, Title, Tooltip, Legend
);

// Helper: Currency Format
const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

// --- 1. Smart Alerts Panel (Left) ---
const SmartAlertsPanel = ({ data, loading }) => {
    
    const alerts = useMemo(() => {
        if (loading || !data || !data.baseMetrics.totalExpense) return [];
        
        const { avgDailySpend, highestCategory, totalExpense, totalIncome } = data.baseMetrics;
        const newAlerts = [];

        // Alert 1: Savings Rate
        const savingsRate = (totalIncome - totalExpense) / totalIncome;
        if (savingsRate > 0.5) {
            newAlerts.push({
                type: 'success',
                icon: <CheckCircleFill />,
                text: `Excellent! You saved over 50% of your income this period.`
            });
        } else if (savingsRate < 0.1 && savingsRate > 0) {
             newAlerts.push({
                type: 'warning',
                icon: <ExclamationTriangleFill />,
                text: `Warning: Your savings rate is below 10%. Review expenses.`
            });
        } else if (savingsRate <= 0) {
             newAlerts.push({
                type: 'danger',
                icon: <ExclamationTriangleFill />,
                text: `Critical: You are spending more than you earned.`
            });
        }
        
        // Alert 2: Highest Category
        if (highestCategory.amount > 0) {
            newAlerts.push({
                type: 'info',
                icon: <CreditCard />,
                text: `Your top expense was ${highestCategory.name}, totaling ${formatCurrency(highestCategory.amount)}.`
            });
        }
        
        // Alert 3: Daily Spend
        if (avgDailySpend > 0) {
             newAlerts.push({
                type: 'info',
                icon: <CashCoin />,
                text: `Your average daily spend is ${formatCurrency(avgDailySpend)}.`
            });
        }
        
        return newAlerts;

    }, [data, loading]);
    
    return (
        <div className="app-card-advanced smart-alerts-card">
            <div className="card-header-advanced">
                <h3 className="card-title-advanced"><LightningChargeFill className="me-2" /> Smart Alerts</h3>
            </div>
            <div className="card-content-advanced">
                {loading ? <Skeleton count={3} height={40} /> :
                 alerts.length === 0 ? (
                    <div className="empty-state-advanced small">
                        <p>No insights generated yet. Add more transactions.</p>
                    </div>
                 ) : (
                    <ListGroup variant="flush" className="smart-alert-list">
                        {alerts.map((alert, index) => (
                            <ListGroup.Item key={index} className={`smart-alert-item alert-${alert.type}`}>
                                <div className="alert-icon">{alert.icon}</div>
                                <div className="alert-text">{alert.text}</div>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                 )}
            </div>
        </div>
    );
};

// --- 2. Main Dashboard (Center) ---
const MainDashboard = ({ data, loading, selectedDay, onClearSelection }) => {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { beginAtZero: true } }
    };
    
    const lineChartTitle = selectedDay 
        ? `Trend for ${new Date(selectedDay).toLocaleDateString()}`
        : "Income vs. Expense Trend";

    return (
        <div className="app-card-advanced main-dashboard-card">
            <div className="card-header-advanced">
                <h3 className="card-title-advanced"><BarChartLine className="me-2" /> {lineChartTitle}</h3>
                {selectedDay && (
                    <Button variant="outline-danger" size="sm" onClick={onClearSelection}>
                        <XCircle className="me-2" /> Clear Selection
                    </Button>
                )}
            </div>
            <div className="card-content-advanced">
                <div className="report-chart-container-advanced">
                    {loading ? <Skeleton height="100%" /> : (
                        <Line options={chartOptions} data={data.trendData} />
                    )}
                </div>
            </div>
        </div>
    );
};

// --- 3. Breakdown Accordion (Right) ---
const BreakdownAccordion = ({ data, loading }) => {
    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
            legend: { display: false },
        }
    };

    const totalExpense = data.baseMetrics.totalExpense;

    return (
        <Accordion defaultActiveKey="0" className="report-accordion">
            {/* Accordion 1: Category Breakdown */}
            <Accordion.Item eventKey="0">
                <Accordion.Header><CreditCard className="me-2" /> Category Breakdown</Accordion.Header>
                <Accordion.Body>
                    <div className="doughnut-chart-container">
                        {loading ? <Skeleton circle height={180} width={180} /> : (
                            <Doughnut options={doughnutOptions} data={data.categoryData.chartData} />
                        )}
                    </div>
                    <div className="category-list-container">
                        <ListGroup variant="flush" className="category-list">
                            {loading ? <Skeleton count={4} height={30} /> : 
                             data.categoryData.listData.map(cat => (
                                <ListGroup.Item key={cat.name} className="category-list-item">
                                    <div className="category-info">
                                        <span className="category-name">{cat.name}</span>
                                        <span className="category-amount">{formatCurrency(cat.amount)}</span>
                                    </div>
                                    <div className="category-percentage">
                                        {totalExpense ? ((cat.amount / totalExpense) * 100).toFixed(0) : 0}%
                                    </div>
                                </ListGroup.Item>
                             ))
                            }
                        </ListGroup>
                    </div>
                </Accordion.Body>
            </Accordion.Item>
            
            {/* Accordion 2: Top Transactions */}
            <Accordion.Item eventKey="1">
                <Accordion.Header><ListStars className="me-2" /> Top Transactions</Accordion.Header>
                <Accordion.Body>
                     <div className="top-tx-container">
                        <h5 className="top-tx-title income"><GraphUp /> Top Incomes</h5>
                        <ListGroup variant="flush" className="top-tx-list">
                            {loading ? <Skeleton count={3} height={20} /> :
                             data.topTransactions.incomes.length === 0 ? <span className="small text-muted">No incomes</span> :
                             data.topTransactions.incomes.map(tx => (
                                <ListGroup.Item key={tx.id} className="top-tx-item">
                                    <span>{tx.title}</span>
                                    <span className="fw-bold">{formatCurrency(tx.amount)}</span>
                                </ListGroup.Item>
                             ))
                            }
                        </ListGroup>
                    </div>
                    <hr className="my-3" />
                     <div className="top-tx-container">
                        <h5 className="top-tx-title expense"><GraphDown /> Top Expenses</h5>
                        <ListGroup variant="flush" className="top-tx-list">
                            {loading ? <Skeleton count={3} height={20} /> :
                             data.topTransactions.expenses.length === 0 ? <span className="small text-muted">No expenses</span> :
                             data.topTransactions.expenses.map(tx => (
                                <ListGroup.Item key={tx.id} className="top-tx-item">
                                    <span>{tx.title}</span>
                                    <span className="fw-bold">{formatCurrency(tx.amount)}</span>
                                </ListGroup.Item>
                             ))
                            }
                        </ListGroup>
                    </div>
                </Accordion.Body>
            </Accordion.Item>
        </Accordion>
    );
};

// --- 4. Financial DNA (Heatmap) ---
const FinancialDnaHeatmap = ({ data, loading, onDayClick }) => {
    
    const now = new Date();
    const startDate = new Date(now.getFullYear(), 0, 1); // Year start
    const endDate = new Date(now.getFullYear(), 11, 31); // Year end

    return (
        <div className="app-card-advanced financial-dna-card">
            <div className="card-header-advanced">
                <h3 className="card-title-advanced"><Calendar3 className="me-2" /> Financial DNA (Daily Spending)</h3>
            </div>
            <div className="card-content-advanced">
                {loading ? <Skeleton height={200} /> : (
                    <>
                    <CalendarHeatmap
                        startDate={startDate}
                        endDate={endDate}
                        values={data.heatmapData}
                        classForValue={(value) => {
                            if (!value) return 'color-empty';
                            if (value.count > 10000) return 'color-scale-4';
                            if (value.count > 5000) return 'color-scale-3';
                            if (value.count > 1000) return 'color-scale-2';
                            if (value.count > 0) return 'color-scale-1';
                            return 'color-empty';
                        }}
                        tooltipDataAttrs={value => {
                            const date = value.date ? new Date(value.date).toLocaleDateString() : '';
                            const spend = value.count ? formatCurrency(value.count) : 'No spending';
                            return { 'data-tooltip-id': 'heatmap-tooltip', 'data-tooltip-content': `${date}: ${spend}` };
                        }}
                        onClick={(value) => value && onDayClick(value.date)}
                    />
                    <ReactTooltip id="heatmap-tooltip" />
                    </>
                )}
            </div>
        </div>
    );
};


// --- Main Reports Page Component ---
export default function Reports() {
  const [selectedDay, setSelectedDay] = useState(null); 
  const { docs: transactions, loading } = useFirestore('transactions');

  // --- (NAYA) Centralized Data Processing ---
  const reportData = useMemo(() => {
    
    // 1. Base Data (Poore saal ka data)
    const now = new Date();
    const startDate = new Date(now.getFullYear(), 0, 1);
    const endDate = new Date(now.getFullYear(), 11, 31);
    
    const baseTransactions = transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate >= startDate && txDate <= endDate;
    });
    
    // 2. Heatmap Data (Base Data se banta hai)
    const dailySpend = {};
    baseTransactions.filter(tx => tx.type === 'expense').forEach(tx => {
        // --- (FIX) ISO String se sirf date (YYYY-MM-DD) nikaalein ---
        const dateString = tx.date.split('T')[0];
        dailySpend[dateString] = (dailySpend[dateString] || 0) + tx.amount;
    });
    const heatmapData = Object.keys(dailySpend).map(date => ({
        date: date,
        count: dailySpend[date]
    }));
    
    // 3. Display Data (Data Brushing Logic)
    const displayedTransactions = selectedDay
        ? baseTransactions.filter(tx => tx.date.startsWith(selectedDay)) // '2025-11-11' se start hone waale
        : baseTransactions;

    // 4. Calculate Base Metrics & Insights (Poore saal ke data par)
    let totalIncome = 0, totalExpense = 0;
    baseTransactions.forEach(tx => {
      if (tx.type === 'income') totalIncome += tx.amount;
      if (tx.type === 'expense') totalExpense += tx.amount;
    });
    const netSavings = totalIncome - totalExpense;
    
    const categoriesForInsights = {};
    baseTransactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        categoriesForInsights[tx.category] = (categoriesForInsights[tx.category] || 0) + tx.amount;
      });
    const categoryListForInsights = Object.keys(categoriesForInsights)
        .map(name => ({ name, amount: categoriesForInsights[name] }))
        .sort((a, b) => b.amount - a.amount);
        
    const numDays = 365;
    const avgDailySpend = totalExpense > 0 ? (totalExpense / numDays) : 0;
    const highestCategory = categoryListForInsights.length > 0 
        ? categoryListForInsights[0] 
        : { name: 'N/A', amount: 0 };
    
    const baseMetrics = { totalIncome, totalExpense, netSavings, avgDailySpend, highestCategory };

    // 5. Calculate Trend Data (Displayed Data par)
    const trendLabels = [];
    const trendIncome = {};
    const trendExpense = {};
    
    if (selectedDay) {
        trendLabels.push(new Date(selectedDay).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        trendIncome[selectedDay] = 0;
        trendExpense[selectedDay] = 0;
    } else { 
        let currentLoopDate = new Date(startDate);
        while (currentLoopDate <= endDate) {
            let label = currentLoopDate.toLocaleString('default', { month: 'short' }); // "Jan", "Feb"
            if (!trendLabels.includes(label)) {
                trendLabels.push(label);
                trendIncome[label] = 0;
                trendExpense[label] = 0;
            }
            currentLoopDate.setMonth(currentLoopDate.getMonth() + 1);
        }
    }
    
    displayedTransactions.forEach(tx => {
        const txDate = new Date(tx.date);
        const label = selectedDay 
            ? new Date(selectedDay).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : txDate.toLocaleString('default', { month: 'short' });
        
        if (tx.type === 'income') {
            if (trendIncome.hasOwnProperty(label)) trendIncome[label] += tx.amount;
        } else if (tx.type === 'expense') {
            if (trendExpense.hasOwnProperty(label)) trendExpense[label] += tx.amount;
        }
    });

    const trendData = {
        labels: trendLabels,
        datasets: [
            { label: 'Income', data: Object.values(trendIncome), borderColor: 'rgb(22, 163, 74)', tension: 0.1 },
            { label: 'Expense', data: Object.values(trendExpense), borderColor: 'rgb(220, 38, 38)', tension: 0.1 },
        ],
    };
    
    // 6. Calculate Category Data (Displayed Data par)
    const categories = {};
    displayedTransactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
      });
    
    const categoryChartData = {
        labels: Object.keys(categories),
        datasets: [{
            data: Object.values(categories),
            backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'],
            borderWidth: 0,
        }],
    };
    const categoryListData = Object.keys(categories)
        .map(name => ({ name, amount: categories[name] }))
        .sort((a, b) => b.amount - a.amount);
        
    // 7. Calculate Top Transactions (Displayed Data par)
    const topIncomes = displayedTransactions.filter(tx => tx.type === 'income').sort((a, b) => b.amount - a.amount).slice(0, 5);
    const topExpenses = displayedTransactions.filter(tx => tx.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5);

    return {
        baseMetrics,
        heatmapData,
        trendData,
        categoryData: { chartData: categoryChartData, listData: categoryListData },
        topTransactions: { incomes: topIncomes, expenses: topExpenses },
    };

  }, [transactions, selectedDay]); // Ab yeh 'selectedDay' par bhi depend karta hai

  return (
    <>
      <h1 className="page-title mb-4">Financial Observatory</h1>
      
      {transactions.length === 0 && !loading ? (
        <Alert variant="info" className="text-center">
          No transactions found. Add some data from the Dashboard to see your reports.
        </Alert>
      ) : (
        <>
            <Row className="gy-4">
                {/* 1. Smart Alerts (Left) */}
                <Col lg={3}>
                    <SmartAlertsPanel data={reportData} loading={loading} />
                </Col>
                
                {/* 2. Main Chart (Center) */}
                <Col lg={5}>
                    <MainDashboard 
                        data={reportData} 
                        loading={loading} 
                        selectedDay={selectedDay}
                        onClearSelection={() => setSelectedDay(null)}
                    />
                </Col>
                
                {/* 3. Breakdown (Right) */}
                <Col lg={4}>
                    <BreakdownAccordion data={reportData} loading={loading} />
                </Col>
                
                {/* 4. Heatmap (Full Width) */}
                <Col xs={12}>
                    <FinancialDnaHeatmap 
                        data={reportData} 
                        loading={loading}
                        onDayClick={(date) => setSelectedDay(date)}
                    />
                </Col>
            </Row>
        </>
      )}
    </>
  );
}