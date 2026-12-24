import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 3000;

function startServer() {
  console.log(`Server running at http://localhost:${PORT}`);
}

app.listen(PORT, startServer);