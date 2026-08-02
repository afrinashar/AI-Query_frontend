# 🔮 DB Query AI – Intelligent Database Query Generator

DB Query AI is a MERN-based AI-powered application that converts natural language into SQL or MongoDB queries. Users can upload database schemas, visualize database structures, generate optimized queries using Google Gemini AI, view execution results, and analyze them with interactive charts.

---

## 🚀 Features

### 📂 Schema Management
- Built-in SQL and MongoDB sample schemas
- Upload custom SQL DDL or MongoDB JSON schemas
- Automatic schema parsing
- Visual schema explorer
- Delete uploaded schemas

### 🤖 AI Query Generation
- Convert plain English into SQL or MongoDB queries
- Supports Google Gemini API
- Sandbox mode when API key is unavailable
- Query explanation
- Query optimization suggestions

### 📊 Data Visualization
- Mock execution engine
- Interactive charts using Recharts
  - Bar Chart
  - Line Chart
  - Pie Chart
- Dynamic data table

### 📜 History Management
- Store generated queries
- Search history
- Favorite important queries
- Delete history
- Reload previous queries

### 🔑 API Configuration
- Configure Gemini API key
- Local storage support
- Automatic API detection

---

# 🛠 Tech Stack

## Frontend
- React
- JavaScript (ES6)
- CSS
- Lucide React Icons
- Recharts

## Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Google Gemini API

---

# 📁 Project Structure

```
project/
│
├── client/
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── ...
│   │
│   └── public/
│
├── server/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── services/
│   ├── app.js
│   └── server.js
│
├── package.json
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/db-query-ai.git
```

```bash
cd db-query-ai
```

---

## Install Frontend

```bash
cd client
npm install
```

---

## Install Backend

```bash
cd ../server
npm install
```

---

# ▶️ Running the Project

## Start Backend

```bash
npm start
```

Runs on

```
http://localhost:5000
```

---

## Start Frontend

```bash
cd client
npm start
```

Runs on

```
http://localhost:3000
```

---

# 🔑 Gemini API Setup

1. Open Google AI Studio.
2. Generate a Gemini API key.
3. Launch the application.
4. Open **Settings**.
5. Paste the API key.
6. Save it.

The key is stored locally in browser local storage.

If no API key is provided, the application automatically switches to Sandbox mode.

---

# 📌 Supported Databases

### SQL
- MySQL
- PostgreSQL
- SQL Server
- Generic SQL

### MongoDB

- Collection schema parsing
- Aggregation query generation

---

# ✨ Main Functionalities

## Schema Upload

Upload:

- SQL DDL

```sql
CREATE TABLE users(
 id INT PRIMARY KEY,
 name VARCHAR(100)
);
```

or

MongoDB JSON

```json
{
  "users":{
      "_id":"ObjectId",
      "name":"String"
  }
}
```

---

## Natural Language Queries

Examples:

```
Show customers who spent more than ₹50,000 this month.
```

```
List doctors with more than 10 years of experience.
```

```
Find total revenue grouped by order status.
```

```
Find users who subscribed this month.
```

---

## Generated Output

The application generates:

- SQL Query
- MongoDB Query
- Query Explanation
- Optimization Tips
- Mock Execution Result
- Interactive Charts

---

# 📊 Charts

The dashboard supports

- 📈 Line Chart
- 📊 Bar Chart
- 🥧 Pie Chart

using Recharts.

---

# 📚 Query History

Users can

- Save generated queries
- Search previous queries
- Mark favorites
- Delete history
- Restore previous sessions

---

# 💾 Local Storage

The application stores

- Gemini API Key
- Query History

when backend services are unavailable.

---

# 🔄 Backend APIs

## Status

```
GET /api/status
```

---

## Upload Schema

```
POST /api/schema
```

---

## Delete Schema

```
DELETE /api/schema/:id
```

---

## Generate Query

```
POST /api/query/generate
```

---

## History

```
GET /api/history
```

---

## Favorite

```
POST /api/history/favorite/:id
```

---

## Delete History

```
DELETE /api/history/:id
```

---

# 🎯 Future Improvements

- Real database execution
- ER Diagram generation
- Authentication
- Export SQL
- Export PDF reports
- Dark/Light theme
- AI chat assistant
- Multi-database support
- PostgreSQL optimizer
- Query benchmarking

---

# 👨‍💻 Author

Developed as a MERN Stack + Google Gemini AI project for intelligent database query generation and visualization.

---

# 📄 License

This project is licensed under the MIT License.

```

This README matches the functionality shown in your React application, including schema management, AI-powered query generation, history, visualization, Gemini integration, and backend API endpoints.
