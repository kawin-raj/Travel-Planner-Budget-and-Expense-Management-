const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());

// Serve the frontend from the workspace root
app.use(express.static(__dirname));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/add-expense', (req, res) => {
  const {
    title,
    amount,
    category,
    currentExpenses = [],
    tripDays,
    dailyBudget,
    expenseDate
  } = req.body;

  const safeTripDays = Number(tripDays) > 0 ? Number(tripDays) : 1;
  const safeDailyBudget = Number(dailyBudget) > 0 ? Number(dailyBudget) : 0;
  const safeExpenseDate = expenseDate || new Date().toISOString().slice(0, 10);

  const newExpense = {
    title,
    amount: Number(amount),
    category,
    date: safeExpenseDate
  };

  const allExpenses = [...currentExpenses, newExpense];

  let totalSpent = 0;
  let dateSpent = 0;

  for (let i = 0; i < allExpenses.length; i++) {
    totalSpent += allExpenses[i].amount;
    if (allExpenses[i].date === safeExpenseDate) {
      dateSpent += allExpenses[i].amount;
    }
  }

  const totalBudget = safeTripDays * safeDailyBudget;
  const remainingTotal = Math.max(totalBudget - totalSpent, 0);
  const dateBudget = safeDailyBudget;
  const dateRemaining = Math.max(dateBudget - dateSpent, 0);

  let isOverbudget = false;
  let coachMessage = `✅ Spending looks good for ${safeExpenseDate}.`;

  if (dateSpent > dateBudget) {
    isOverbudget = true;
    coachMessage = `⚠️ ${safeExpenseDate} is over its daily budget. Reduce spending to stay on track.`;
  } else if (totalSpent > totalBudget) {
    isOverbudget = true;
    coachMessage = `⚠️ Total trip spending has crossed the planned budget.`;
  }

  res.json({
    allExpenses,
    totalBudget,
    remainingTotal,
    tripDays: safeTripDays,
    dailyBudget: safeDailyBudget,
    dateBudget,
    dateRemaining,
    isOverbudget,
    coachMessage
  });
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});