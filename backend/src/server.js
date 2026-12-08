// Starts the API server.
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`ShiftBoard API running on port ${PORT}`);
});
