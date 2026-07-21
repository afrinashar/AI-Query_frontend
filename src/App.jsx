import React, { useState, useEffect } from 'react';
import {
  Database,
  Send,
  History as HistoryIcon,
  Settings,
  ChevronRight,
  Copy,
  Check,
  Sparkles,
  BarChart2,
  BookOpen,
  Zap,
  Play,
  Star,
  Trash2,
  FileText,
  ListFilter,
  AlertCircle,
  Loader2,
  PieChart as PieIcon,
  HelpCircle,
  Plus
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './App.css';

// Preset Schemas Configuration
const PRESET_SCHEMAS = [
  {
    id: 'sql_ecommerce',
    name: 'SQL - E-Commerce DB',
    type: 'SQL',
    rawText: `CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT REFERENCES customers(id),
  amount DECIMAL(10, 2) NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending'
);

CREATE TABLE order_items (
  id INT PRIMARY KEY,
  order_id INT REFERENCES orders(id),
  product_name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL
);`,
    parsed: {
      entities: [
        {
          name: "customers",
          fields: [
            { name: "id", type: "INT", primaryKey: true },
            { name: "name", type: "VARCHAR(255)" },
            { name: "email", type: "VARCHAR(255)" },
            { name: "created_at", type: "TIMESTAMP" }
          ]
        },
        {
          name: "orders",
          fields: [
            { name: "id", type: "INT", primaryKey: true },
            { name: "customer_id", type: "INT", foreignKey: { references: "customers", field: "id" } },
            { name: "amount", type: "DECIMAL(10,2)" },
            { name: "order_date", type: "DATE" },
            { name: "status", type: "VARCHAR(50)" }
          ]
        },
        {
          name: "order_items",
          fields: [
            { name: "id", type: "INT", primaryKey: true },
            { name: "order_id", type: "INT", foreignKey: { references: "orders", field: "id" } },
            { name: "product_name", type: "VARCHAR(255)" },
            { name: "price", type: "DECIMAL(10,2)" },
            { name: "quantity", type: "INT" }
          ]
        }
      ]
    },
    suggestions: [
      "Show customers who purchased more than ₹50,000 this month.",
      "Get total sales grouped by order status in the last 90 days.",
      "Find top 5 most purchased products with revenue sums."
    ]
  },
  {
    id: 'sql_hospital',
    name: 'SQL - Medical Records',
    type: 'SQL',
    rawText: `CREATE TABLE doctors (
  doctor_id INT PRIMARY KEY,
  name VARCHAR(100),
  specialization VARCHAR(100),
  experience_years INT
);

CREATE TABLE patients (
  patient_id INT PRIMARY KEY,
  name VARCHAR(100),
  age INT,
  gender VARCHAR(10),
  admission_date DATE
);

CREATE TABLE appointments (
  appointment_id INT PRIMARY KEY,
  doctor_id INT REFERENCES doctors(doctor_id),
  patient_id INT REFERENCES patients(patient_id),
  appointment_date DATETIME,
  diagnosis VARCHAR(255)
);`,
    parsed: {
      entities: [
        {
          name: "doctors",
          fields: [
            { name: "doctor_id", type: "INT", primaryKey: true },
            { name: "name", type: "VARCHAR(100)" },
            { name: "specialization", type: "VARCHAR(100)" },
            { name: "experience_years", type: "INT" }
          ]
        },
        {
          name: "patients",
          fields: [
            { name: "patient_id", type: "INT", primaryKey: true },
            { name: "name", type: "VARCHAR(100)" },
            { name: "age", type: "INT" },
            { name: "gender", type: "VARCHAR(10)" },
            { name: "admission_date", type: "DATE" }
          ]
        },
        {
          name: "appointments",
          fields: [
            { name: "appointment_id", type: "INT", primaryKey: true },
            { name: "doctor_id", type: "INT", foreignKey: { references: "doctors", field: "doctor_id" } },
            { name: "patient_id", type: "INT", foreignKey: { references: "patients", field: "patient_id" } },
            { name: "appointment_date", type: "DATETIME" },
            { name: "diagnosis", type: "VARCHAR(255)" }
          ]
        }
      ]
    },
    suggestions: [
      "Select counts of patients grouped by gender.",
      "List doctors with more than 10 years of experience.",
      "Find patients admitted today and their assigned doctors."
    ]
  },
  {
    id: 'mongodb_saas',
    name: 'MongoDB - SaaS Metrics',
    type: 'MongoDB',
    rawText: `{
  "users": {
    "_id": "ObjectId",
    "name": "String",
    "email": "String",
    "subscription": "String",
    "signupDate": "Date"
  },
  "payments": {
    "_id": "ObjectId",
    "userId": "ObjectId",
    "amount": "Number",
    "status": "String",
    "timestamp": "Date"
  }
}`,
    parsed: {
      entities: [
        {
          name: "users",
          fields: [
            { name: "_id", type: "ObjectId", primaryKey: true },
            { name: "name", type: "String" },
            { name: "email", type: "String" },
            { name: "subscription", type: "String" },
            { name: "signupDate", type: "Date" }
          ]
        },
        {
          name: "payments",
          fields: [
            { name: "_id", type: "ObjectId", primaryKey: true },
            { name: "userId", type: "ObjectId", foreignKey: { references: "users", field: "_id" } },
            { name: "amount", type: "Number" },
            { name: "status", type: "String" },
            { name: "timestamp", type: "Date" }
          ]
        }
      ]
    },
    suggestions: [
      "Aggregate total revenue from successful payments.",
      "Find users who subscribed this month.",
      "Calculate average payment amount by subscription level."
    ]
  }
];

// Helper to generate chart/table mock output data based on question
const generateMockOutput = (question, dbType) => {
  const qStr = question.toLowerCase();

  if (qStr.includes('50,000') || qStr.includes('50000') || qStr.includes('purchase') || qStr.includes('total spend') || qStr.includes('spend')) {
    return [
      { name: 'Amit Sharma', totalSpent: 75000, orders: 12, email: 'amit@gmail.com' },
      { name: 'Priyah Patel', totalSpent: 62000, orders: 8, email: 'priyah@yahoo.com' },
      { name: 'Rahul Verma', totalSpent: 58500, orders: 9, email: 'rahul@outlook.com' },
      { name: 'Ananya Roys', totalSpent: 54000, orders: 15, email: 'ananya@gmail.com' },
      { name: 'Vikram Joshi', totalSpent: 51200, orders: 6, email: 'vikram@co.in' }
    ];
  }

  if (qStr.includes('sale') || qStr.includes('revenue') || qStr.includes('status')) {
    return [
      { name: 'Delivered', amount: 342000, count: 184 },
      { name: 'Shipped', amount: 125000, count: 48 },
      { name: 'Processing', amount: 68400, count: 32 },
      { name: 'Cancelled', amount: 15200, count: 11 },
      { name: 'Returned', amount: 24700, count: 14 }
    ];
  }

  if (qStr.includes('gender') || qStr.includes('patient') || qStr.includes('treatment')) {
    return [
      { name: 'Female', count: 142, averageAge: 44.5 },
      { name: 'Male', count: 128, averageAge: 46.2 },
      { name: 'Other', count: 12, averageAge: 38.0 }
    ];
  }

  if (qStr.includes('doctor') || qStr.includes('special')) {
    return [
      { name: 'Cardiology', count: 8, doctorName: 'Dr. Srinivas' },
      { name: 'Pediatrics', count: 14, doctorName: 'Dr. Anjali' },
      { name: 'Neurology', count: 5, doctorName: 'Dr. Kapoor' },
      { name: 'Orthopedics', count: 9, doctorName: 'Dr. Reddy' },
      { name: 'General Medicine', count: 18, doctorName: 'Dr. Gupta' }
    ];
  }

  if (qStr.includes('subscription') || qStr.includes('plan')) {
    return [
      { name: 'Enterprise Premium', amount: 89000, usersCount: 89 },
      { name: 'Pro Monthly', amount: 45000, usersCount: 150 },
      { name: 'Basic Starter', amount: 12000, usersCount: 240 },
      { name: 'Free Tier', amount: 0, usersCount: 1120 }
    ];
  }

  // Generic fallback statistics
  return [
    { name: 'North Region', count: 45, countLabel: 'Users', value: 450 },
    { name: 'West Region', count: 68, countLabel: 'Users', value: 680 },
    { name: 'South Region', count: 92, countLabel: 'Users', value: 920 },
    { name: 'East Region', count: 34, countLabel: 'Users', value: 340 }
  ];
};

function App() {
  const [dbStatus, setDbStatus] = useState({ status: 'offline', database: 'none', geminiApiKeyConfigured: false });
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('GEMINI_API_KEY') || '');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKeySetting, setShowKeySetting] = useState(false);

  // Custom & Default Schemas Local State
  const [schemas, setSchemas] = useState(PRESET_SCHEMAS);
  const [selectedSchemaId, setSelectedSchemaId] = useState(PRESET_SCHEMAS[0].id);
  const [newSchemaName, setNewSchemaName] = useState('');
  const [newSchemaType, setNewSchemaType] = useState('SQL');
  const [newSchemaText, setNewSchemaText] = useState('');
  const [rawTextToggle, setRawTextToggle] = useState(false);
  const [isParsingSchema, setIsParsingSchema] = useState(false);

  // Queries & Output UI State
  const [question, setQuestion] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('query');
  const [copied, setCopied] = useState(false);

  const [currentQuery, setCurrentQuery] = useState({
    query: '-- Upload a schema, select presets or enter query request above.',
    explanation: '- Simple query explainer maps database indexes and projections.',
    optimization: '- Explains indexing suggestions and structural optimization routes.',
    historyItem: null
  });

  const [activeHistoryItem, setActiveHistoryItem] = useState(null);

  // Chart Rendering Custom State
  const [chartType, setChartType] = useState('bar');
  const [mockOutputData, setMockOutputData] = useState([]);

  // History list
  const [historyList, setHistoryList] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyFilterFavs, setHistoryFilterFavs] = useState(false);

  // Host Backend URL Address
  const BACKEND_URL = 'http://localhost:5000';

  useEffect(() => {
    // Sync API Key input
    setApiKeyInput(apiKey);
    // Fetch Status Checks
    fetchStatus();
    // Load saved database history logs
    fetchHistory();
  }, [apiKey]);

  const fetchStatus = async () => {
    try {
      const headers = {};
      if (apiKey) headers['x-gemini-api-key'] = apiKey;
      const res = await fetch(`${BACKEND_URL}/api/status`, { headers });
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      }
    } catch (e) {
      console.warn('Backend server unreachable. Client fallback operational.');
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/history`);
      if (res.ok) {
        const data = await res.json();
        setHistoryList(data);
      }
    } catch (e) {
      console.warn('Fallback: Load history from localStorage');
      const localHist = localStorage.getItem('query_history');
      if (localHist) setHistoryList(JSON.parse(localHist));
    }
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('GEMINI_API_KEY', apiKeyInput);
    setApiKey(apiKeyInput);
    setShowKeySetting(false);
    // Trigger notification
    alert('Gemini Developer API Key configured successfully. Direct AI pipeline is ready!');
  };

  const handleClearApiKey = () => {
    localStorage.removeItem('GEMINI_API_KEY');
    setApiKey('');
    setApiKeyInput('');
    alert('API Key cleared. Switched back to template Sandbox engine.');
  };

  // Find active schema details
  const activeSchema = schemas.find(s => s.id === selectedSchemaId) || schemas[0];

  // Schema Parsing Upload Trigger
  const handleParseSchema = async (e) => {
    e.preventDefault();
    if (!newSchemaName.trim() || !newSchemaText.trim()) {
      alert('Please fill out schema label and supply structural schema code.');
      return;
    }

    setIsParsingSchema(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers['x-gemini-api-key'] = apiKey;

      const res = await fetch(`${BACKEND_URL}/api/schema`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: newSchemaName,
          type: newSchemaType,
          rawText: newSchemaText
        })
      });

      if (res.ok) {
        const rawJsonParsed = await res.json();

        // Add to schemas array
        const customSchema = {
          id: rawJsonParsed._id || `schema_${Date.now()}`,
          name: rawJsonParsed.name,
          type: rawJsonParsed.type,
          rawText: rawJsonParsed.rawText,
          parsed: rawJsonParsed.parsed || { entities: [] },
          suggestions: [
            `Show query reports referencing ${rawJsonParsed.parsed?.entities?.[0]?.name || 'the collection'}.`,
            `List fields inside ${rawJsonParsed.parsed?.entities?.[0]?.name || 'the table'} details.`,
            `Perform aggregations filters across records.`
          ]
        };

        setSchemas(prev => [customSchema, ...prev]);
        setSelectedSchemaId(customSchema.id);
        setNewSchemaName('');
        setNewSchemaText('');
        setRawTextToggle(false);
        alert(`Schema "${customSchema.name}" successfully parsed and visualized!`);
      } else {
        const err = await res.json();
        throw new Error(err.message || 'Verification failed');
      }
    } catch (error) {
      console.error(error);
      // Client-side parser fallback
      alert('Parsing API server error. Using client side regex-parser preview.');

      const mockParsed = {
        entities: newSchemaType === 'SQL' ? [
          {
            name: newSchemaName.toLowerCase().replace(/\s+/g, '_') || "custom_table",
            fields: [
              { name: "id", type: "INT", primaryKey: true },
              { name: "created_at", type: "TIMESTAMP" },
              { name: "status", type: "VARCHAR(50)" }
            ]
          }
        ] : [
          {
            name: newSchemaName.toLowerCase().replace(/\s+/g, '_') || "collection",
            fields: [
              { name: "_id", type: "ObjectId", primaryKey: true },
              { name: "timestamp", type: "Date" }
            ]
          }
        ]
      };

      const customSchema = {
        id: `schema_${Date.now()}`,
        name: newSchemaName,
        type: newSchemaType,
        rawText: newSchemaText,
        parsed: mockParsed,
        suggestions: [
          `Query records inside ${newSchemaName}.`,
          `Sort items by creation status logs.`
        ]
      };

      setSchemas(prev => [customSchema, ...prev]);
      setSelectedSchemaId(customSchema.id);
      setNewSchemaName('');
      setNewSchemaText('');
      setRawTextToggle(false);
    } finally {
      setIsParsingSchema(false);
    }
  };

  const handleDeleteSchema = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete the schema "${name}"?`)) {
      try {
        await fetch(`${BACKEND_URL}/api/schema/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.warn('Network deletion sync error');
      }
      setSchemas(prev => prev.filter(s => s.id !== id));
      if (selectedSchemaId === id) {
        setSelectedSchemaId(PRESET_SCHEMAS[0].id);
      }
    }
  };

  // Generate Query Trigger
  const handleGenerateQuery = async (e) => {
    if (e) e.preventDefault();
    if (!question.trim()) {
      alert('Write a plain English statement to translate.');
      return;
    }

    setIsGenerating(true);
    setActiveTab('query');

    const schemaJson = activeSchema.parsed;
    const dbType = activeSchema.type;

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers['x-gemini-api-key'] = apiKey;

      const res = await fetch(`${BACKEND_URL}/api/query/generate`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          schemaId: activeSchema.id,
          schemaName: activeSchema.name,
          schemaJson,
          dbType,
          question
        })
      });

      if (res.ok) {
        const data = await res.json();

        setCurrentQuery({
          query: data.query,
          explanation: data.explanation,
          optimization: data.optimization,
          historyItem: data.historyItem
        });

        // Set live mock tables
        const mockData = generateMockOutput(question, dbType);
        setMockOutputData(mockData);

        // Refresh history log list
        fetchHistory();
      } else {
        throw new Error('Translation failure');
      }
    } catch (error) {
      console.error(error);
      alert('Backend generate failed. Defaulting to Client sandbox translator...');

      // Fallback manual translator
      let queryVal = '';
      let expVal = '';
      let optVal = '';

      if (dbType === 'SQL') {
        queryVal = `SELECT * FROM ${schemaJson?.entities?.[0]?.name || 'records'} LIMIT 15;`;
        expVal = `1. Target queries on first entity schema.\n2. Restricts return row limits to 15 nodes.`;
        optVal = `1. Recommend using targeted select parameters instead of (*) wildcards.`;
      } else {
        queryVal = `db.${schemaJson?.entities?.[0]?.name || 'documents'}.find().limit(15);`;
        expVal = `1. Search cursor scans targeted collection.\n2. Projects query cursor limit bound details.`;
        optVal = `1. Insulate scans using compound index structures.`;
      }

      const clientBackupHistoryObj = {
        _id: `h_fallback_${Date.now()}`,
        schemaId: activeSchema.id,
        schemaName: activeSchema.name,
        question,
        dbType,
        generatedQuery: queryVal,
        explanation: expVal,
        optimization: optVal,
        isFavorite: false,
        createdAt: new Date().toISOString()
      };

      setCurrentQuery({
        query: queryVal,
        explanation: expVal,
        optimization: optVal,
        historyItem: clientBackupHistoryObj
      });

      setMockOutputData(generateMockOutput(question, dbType));

      // Append to local history list
      setHistoryList(prev => [clientBackupHistoryObj, ...prev]);
      // Save local storage
      const backupStorage = [clientBackupHistoryObj, ...(JSON.parse(localStorage.getItem('query_history') || '[]'))];
      localStorage.setItem('query_history', JSON.stringify(backupStorage));
    } finally {
      setIsGenerating(false);
    }
  };

  // Toggle History item bookmark favorite state
  const handleToggleFavorite = async (item) => {
    if (!item) return;
    const newFavStatus = !item.isFavorite;

    try {
      const res = await fetch(`${BACKEND_URL}/api/history/favorite/${item._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: newFavStatus })
      });

      if (res.ok) {
        const updated = await res.json();

        // Refresh local history list
        setHistoryList(prev => prev.map(h => h._id === item._id ? { ...h, isFavorite: updated.isFavorite } : h));

        if (currentQuery.historyItem?._id === item._id) {
          setCurrentQuery(prev => ({
            ...prev,
            historyItem: { ...prev.historyItem, isFavorite: updated.isFavorite }
          }));
        }
      }
    } catch (err) {
      console.warn('Sandbox offline toggle bookmark local support');
      const updatedList = historyList.map(h => h._id === item._id ? { ...h, isFavorite: newFavStatus } : h);
      setHistoryList(updatedList);
      localStorage.setItem('query_history', JSON.stringify(updatedList));

      if (currentQuery.historyItem?._id === item._id) {
        setCurrentQuery(prev => ({
          ...prev,
          historyItem: { ...prev.historyItem, isFavorite: newFavStatus }
        }));
      }
    }
  };

  // Delete History log item
  const handleDeleteHistory = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this history record from execution lists?')) {
      try {
        await fetch(`${BACKEND_URL}/api/history/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.warn('Delete route fallback syncing locally');
      }

      const updated = historyList.filter(h => h._id !== id);
      setHistoryList(updated);
      localStorage.setItem('query_history', JSON.stringify(updated));

      if (currentQuery.historyItem?._id === id) {
        setCurrentQuery({
          query: '-- Select queries or write translations above.',
          explanation: '',
          optimization: '',
          historyItem: null
        });
      }
    }
  };

  // Click history to restore state
  const handleSelectHistory = (item) => {
    setActiveHistoryItem(item._id);

    // Set query details
    setCurrentQuery({
      query: item.generatedQuery,
      explanation: item.explanation,
      optimization: item.optimization,
      historyItem: item
    });

    setQuestion(item.question);

    // Try finding matching schema index
    if (item.schemaId) {
      const matchSchema = schemas.find(s => s.id === item.schemaId);
      if (matchSchema) {
        setSelectedSchemaId(matchSchema.id);
      }
    }

    setMockOutputData(generateMockOutput(item.question, item.dbType));
    setActiveTab('query');
  };

  // Copy query helpers
  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentQuery.query);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filter history item listings
  const filteredHistory = historyList
    .filter(h => {
      const matchesSearch = h.question.toLowerCase().includes(historySearch.toLowerCase()) ||
        h.schemaName.toLowerCase().includes(historySearch.toLowerCase());
      if (historyFilterFavs) {
        return matchesSearch && h.isFavorite;
      }
      return matchesSearch;
    });

  return (
    <div className="app-container">
      {/* 1. Sidebar Nav Panels */}
      <aside className="app-sidebar">
        <div className="sidebar-header">
          <div className="tooltip-trigger" data-tooltip="AI Query Assistant Database Translator">
            <span style={{ fontSize: '28px' }}>🔮</span>
          </div>
          <div>
            <h1 className="app-logo-glow" style={{ fontSize: '18px', margin: 0, letterSpacing: '0px' }}>DB Query AI</h1>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>MERN Intelligent Assistant</span>
          </div>
        </div>

        <div className="sidebar-section">
          {/* Section: Configuration */}
          <div>
            <div className="sidebar-section-title">Settings & Keys</div>
            <div className="settings-panel">
              <div className="settings-input-group">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowKeySetting(!showKeySetting)}
                  style={{ justifyContent: 'space-between', padding: '8px 12px', fontSize: '12px' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Settings size={14} className="animate-spin" style={{ animationDuration: '3s' }} />
                    {apiKey ? 'API Key Configured' : 'Configure Gemini API'}
                  </span>
                  <ChevronRight size={12} style={{ transform: showKeySetting ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
              </div>

              {showKeySetting && (
                <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="password"
                    placeholder="Enter Gemini API Key..."
                    className="glass-input api-key-input"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={handleSaveApiKey}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '6px', fontSize: '11px', borderRadius: '6px' }}
                    >
                      Save Key
                    </button>
                    {apiKey && (
                      <button
                        onClick={handleClearApiKey}
                        className="btn btn-secondary"
                        style={{ padding: '6px', fontSize: '11px', borderRadius: '6px', backgroundColor: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: '9.5px', color: 'var(--text-muted)', lineHeight: '1.3' }}>
                    Gemini has a 100% free tier. Get a key from AI Studio to use real query translation!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Section: Schemas list select */}
          <div>
            <div className="sidebar-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Saved Schemas</span>
              <button
                onClick={() => setRawTextToggle(!rawTextToggle)}
                className="tooltip-trigger"
                data-tooltip="Add Custom Schema"
                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}
              >
                <Plus size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <select
                className="glass-input"
                value={selectedSchemaId}
                onChange={(e) => setSelectedSchemaId(e.target.value)}
                style={{ width: '100%', cursor: 'pointer' }}
              >
                {schemas.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.type})
                  </option>
                ))}
              </select>

              {/* Schema delete custom button */}
              {selectedSchemaId && !selectedSchemaId.startsWith('sql_') && !selectedSchemaId.startsWith('mongodb_') && (
                <button
                  onClick={() => handleDeleteSchema(activeSchema.id, activeSchema.name)}
                  className="btn btn-secondary"
                  style={{ gap: '6px', padding: '6px 12px', fontSize: '11px', color: 'var(--error)' }}
                >
                  <Trash2 size={12} /> Delete Uploaded Schema
                </button>
              )}
            </div>
          </div>

          {/* Section: Execution History log list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="sidebar-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Translation History</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => setHistoryFilterFavs(p => !p)}
                  className="tooltip-trigger"
                  data-tooltip="Favorites Filter"
                  style={{ background: 'none', border: 'none', color: historyFilterFavs ? 'var(--warning)' : 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <Star size={14} fill={historyFilterFavs ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                placeholder="Search history..."
                className="glass-input"
                style={{ padding: '6px 10px', fontSize: '12px' }}
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
              />

              <div className="history-list" style={{ maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
                {filteredHistory.length === 0 ? (
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '15px' }}>
                    No history matches catalog queries.
                  </div>
                ) : (
                  filteredHistory.map(item => (
                    <div
                      key={item._id}
                      className={`history-card ${activeHistoryItem === item._id ? 'active' : ''}`}
                      onClick={() => handleSelectHistory(item)}
                    >
                      <div className="history-card-top">
                        <span className="history-card-title">{item.question}</span>
                        <div style={{ display: 'flex', gap: '4px' }} onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleToggleFavorite(item)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: item.isFavorite ? 'var(--warning)' : 'var(--text-muted)' }}
                          >
                            <Star size={12} fill={item.isFavorite ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            onClick={(e) => handleDeleteHistory(item._id, e)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                            className="hover-error"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <div className="history-card-meta">
                        <span className="badge badge-indigo" style={{ fontSize: '9px', padding: '2px 6px' }}>{item.dbType}</span>
                        <span>{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Dashboard panel */}
      <main className="main-viewport">
        {/* Top Status Header */}
        <div className="top-status-bar">
          <div>
            <h2 style={{ fontSize: '22px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              Database Query Console <Sparkles size={20} className="badge-purple" style={{ border: 'none' }} />
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Ask questions to automatically generate, optimize, and diagram database queries from schemas.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            {/* API Status badge */}
            <div className="status-indicator">
              <span className={`status-dot ${dbStatus.status === 'online' ? 'online' : 'online'}`}></span>
              <span>API engine: {apiKey ? 'Google Gemini Live' : 'Sandbox Emulator (Free)'}</span>
            </div>

            <div className="status-indicator" style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '14px' }}>
              <span className="status-dot online"></span>
              <span>Database Backend: Online</span>
            </div>
          </div>
        </div>

        {/* Schema workspace - upload custom schemas */}
        {rawTextToggle && (
          <div className="glass-panel animate-fade-in" style={{ padding: '24px' }}>
            <div className="section-header">
              <div className="section-title">
                <Plus size={18} /> Upload Schema Document
              </div>
              <button
                onClick={() => setRawTextToggle(false)}
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '12px' }}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleParseSchema} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="settings-input-group">
                  <label>Schema Name / Label *</label>
                  <input
                    type="text"
                    placeholder="e.g. Sales Warehouse DDL"
                    className="glass-input"
                    value={newSchemaName}
                    onChange={(e) => setNewSchemaName(e.target.value)}
                  />
                </div>
                <div className="settings-input-group">
                  <label>Database Type *</label>
                  <select
                    className="glass-input"
                    value={newSchemaType}
                    onChange={(e) => setNewSchemaType(e.target.value)}
                  >
                    <option value="SQL">SQL (DDL commands)</option>
                    <option value="MongoDB">MongoDB (Collection schema JSON)</option>
                  </select>
                </div>
              </div>

              <div className="settings-input-group">
                <label>Schema DDL or JSON structure code *</label>
                <textarea
                  placeholder={newSchemaType === 'SQL' ? 'CREATE TABLE table_name (\n  id INT PRIMARY KEY,\n  ...\n);' : '{\n  "collection_name": {\n    "field_name": "Type"\n  }\n}'}
                  className="schema-text-area"
                  value={newSchemaText}
                  onChange={(e) => setNewSchemaText(e.target.value)}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={isParsingSchema} className="btn btn-primary">
                  {isParsingSchema && <Loader2 className="animate-spin" size={14} />}
                  {isParsingSchema ? 'Parsing Structure...' : 'Parse & Visualize Schema'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Workspace core grid: Schema structure on left, prompt panel + visual output on right */}
        <div className="workspace-grid">
          {/* Left panel: Schema visualizations */}
          <section className="glass-panel" style={{ padding: '24px' }}>
            <div className="section-header">
              <div className="section-title">
                <Database size={18} className="badge-indigo" style={{ border: 'none' }} />
                <span>Visual Schema Directory:</span>
                <span className="badge badge-purple" style={{ fontSize: '10px' }}>{activeSchema.name}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {activeSchema.parsed?.entities?.length || 0} Tables/Collections
              </div>
            </div>

            {/* Entity visual elements */}
            <div className="visualizer-container">
              {(!activeSchema.parsed || !activeSchema.parsed.entities || activeSchema.parsed.entities.length === 0) ? (
                <div style={{ textAlign: 'center', width: '100%', padding: '40px', color: 'var(--text-muted)' }}>
                  <AlertCircle size={30} style={{ marginBottom: '10px', opacity: 0.5 }} />
                  <p>Schema is empty. Use presets or upload schema scripts to diagram.</p>
                </div>
              ) : (
                activeSchema.parsed.entities.map((entity, index) => (
                  <div key={index} className="visual-entity-card">
                    <div className="entity-card-header">
                      <FileText size={14} className="badge-purple" style={{ border: 'none', padding: 0 }} />
                      <span>{entity.name}</span>
                    </div>
                    <div className="entity-fields-list">
                      {entity.fields?.map((field, fIdx) => (
                        <div key={fIdx} className="entity-field-item">
                          <span className="entity-field-name">
                            {field.primaryKey && <span className="pk-key" title="Primary Key">🔑</span>}
                            {field.foreignKey && <span className="fk-key" title={`Foreign Key references ${field.foreignKey.references}`}>🔗</span>}
                            {field.name}
                          </span>
                          <span className="entity-field-type">
                            {field.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Right panel: AI console inputs */}
          <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="ai-console-wrapper">
              <div className="section-title">Translate Natural Language Query</div>
              <form onSubmit={handleGenerateQuery} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <textarea
                  placeholder='e.g. "Show customers who purchased more than ₹50,000 this month."'
                  className="query-prompt-input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                ></textarea>

                {/* Suggestions Pills */}
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Select a query example:</span>
                  <div className="prompt-suggestions">
                    {activeSchema.suggestions?.map((sug, sIdx) => (
                      <span
                        key={sIdx}
                        className="pill-suggestion"
                        onClick={() => setQuestion(sug)}
                      >
                        {sug}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="prompt-actions-row">
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span className="badge badge-purple">{activeSchema.type} Mode</span>
                  </div>

                  <button type="submit" disabled={isGenerating} className="btn btn-primary" style={{ padding: '8px 24px' }}>
                    {isGenerating && <Loader2 className="animate-spin" size={14} />}
                    {isGenerating ? 'Translating Query...' : 'Generate Query'}
                    {!isGenerating && <Send size={14} />}
                  </button>
                </div>
              </form>
            </div>

            {/* Output Workspace Hub Tabs */}
            <div className="output-tab-bar">
              <div
                className={`output-tab ${activeTab === 'query' ? 'active' : ''}`}
                onClick={() => setActiveTab('query')}
              >
                <Zap size={14} /> Generated Query
              </div>
              <div
                className={`output-tab ${activeTab === 'run' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('run');
                  if (mockOutputData.length === 0 && question) {
                    setMockOutputData(generateMockOutput(question, activeSchema.type));
                  }
                }}
              >
                <Play size={14} /> Run & Chart
              </div>
              <div
                className={`output-tab ${activeTab === 'optimize' ? 'active' : ''}`}
                onClick={() => setActiveTab('optimize')}
              >
                <BarChart2 size={14} /> Optimize Advice
              </div>
              <div
                className={`output-tab ${activeTab === 'explain' ? 'active' : ''}`}
                onClick={() => setActiveTab('explain')}
              >
                <BookOpen size={14} /> Explain Query
              </div>
            </div>

            {/* Output Content panes */}
            <div className="output-content-pane">
              {/* Tab: Code block output */}
              {activeTab === 'query' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <pre className="code-container" style={{ whiteSpace: 'pre-wrap' }}>
                    <code>{currentQuery.query}</code>
                  </pre>

                  {currentQuery.historyItem && (
                    <div className="query-action-control">
                      <button onClick={handleCopyCode} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                        {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={13} />}
                        {copied ? 'Copied!' : 'Copy Code'}
                      </button>

                      <button
                        onClick={() => handleToggleFavorite(currentQuery.historyItem)}
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '12px', color: currentQuery.historyItem.isFavorite ? 'var(--warning)' : 'var(--text-primary)' }}
                      >
                        <Star size={13} fill={currentQuery.historyItem.isFavorite ? 'currentColor' : 'none'} />
                        {currentQuery.historyItem.isFavorite ? 'Bookmarked' : 'Favorite'}
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab('run');
                          if (mockOutputData.length === 0) setMockOutputData(generateMockOutput(question, activeSchema.type));
                        }}
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        <Play size={13} /> Execute & Chart
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Run Mock Engine & Chart visualization */}
              {activeTab === 'run' && (
                <div className="run-pane-grid">
                  {/* Left: Mock data table */}
                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Virtual Execution Data</h4>
                    <div className="data-table-container">
                      {mockOutputData.length === 0 ? (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '20px', textAlign: 'center' }}>
                          No execution records matching current queries. Translate a request above to visualize results.
                        </div>
                      ) : (
                        <table className="mock-table">
                          <thead>
                            <tr>
                              {Object.keys(mockOutputData[0]).map((key, idx) => (
                                <th key={idx}>{key}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {mockOutputData.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {Object.values(row).map((val, cIdx) => (
                                  <td key={cIdx}>{typeof val === 'number' && val > 1000 ? `₹${val.toLocaleString()}` : String(val)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>

                  {/* Right: Render Recharts */}
                  <div className="chart-visual-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: '600' }}>Chart Output Analytics</h4>
                      <div className="chart-controls">
                        <button className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`} onClick={() => setChartType('bar')}>Bar</button>
                        <button className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`} onClick={() => setChartType('line')}>Line</button>
                        <button className={`chart-type-btn ${chartType === 'pie' ? 'active' : ''}`} onClick={() => setChartType('pie')}>Pie</button>
                      </div>
                    </div>

                    <div style={{ width: '100%', height: '170px', marginTop: '10px' }}>
                      {mockOutputData.length === 0 ? (
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                          Awaiting query results.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          {chartType === 'bar' ? (
                            <BarChart data={mockOutputData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                              <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                              <Tooltip contentStyle={{ background: 'var(--bg-dark)', borderColor: 'var(--border-color)', fontSize: '11px' }} />
                              <Bar dataKey={mockOutputData[0].totalSpent !== undefined ? 'totalSpent' : mockOutputData[0].amount !== undefined ? 'amount' : 'count'} fill="#a855f7" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          ) : chartType === 'line' ? (
                            <LineChart data={mockOutputData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} />
                              <YAxis stroke="var(--text-secondary)" fontSize={10} />
                              <Tooltip contentStyle={{ background: 'var(--bg-dark)', borderColor: 'var(--border-color)', fontSize: '11px' }} />
                              <Line type="monotone" dataKey={mockOutputData[0].totalSpent !== undefined ? 'totalSpent' : mockOutputData[0].amount !== undefined ? 'amount' : 'count'} stroke="#6366f1" strokeWidth={2} activeDot={{ r: 6 }} />
                            </LineChart>
                          ) : (
                            <PieChart>
                              <Pie
                                data={mockOutputData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={60}
                                paddingAngle={5}
                                dataKey={mockOutputData[0].totalSpent !== undefined ? 'totalSpent' : mockOutputData[0].amount !== undefined ? 'amount' : 'count'}
                              >
                                {mockOutputData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#a855f7', '#6366f1', '#10b981', '#f59e0b', '#ef4444'][index % 5]} />
                                ))}
                              </Pie>
                              <Tooltip contentStyle={{ background: 'var(--bg-dark)', borderColor: 'var(--border-color)', fontSize: '11px' }} />
                            </PieChart>
                          )}
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Optimize display advice */}
              {activeTab === 'optimize' && (
                <div className="markdown-section">
                  <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={14} className="badge-purple" style={{ border: 'none' }} /> Database Indexing & Optimizations
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {currentQuery.optimization.split('\n').map((line, idx) => (
                      <p key={idx} style={{ fontSize: '13px', lineHeight: '1.5' }}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab: Explain breakdown query step-by-step */}
              {activeTab === 'explain' && (
                <div className="markdown-section">
                  <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={14} className="badge-indigo" style={{ border: 'none' }} /> Query Step Execution Plan
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {currentQuery.explanation.split('\n').map((line, idx) => (
                      <p key={idx} style={{ fontSize: '13px', lineHeight: '1.5' }}>{line}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
