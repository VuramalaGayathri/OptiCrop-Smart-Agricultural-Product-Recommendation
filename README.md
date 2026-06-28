# 🌾 OptiCrop: Smart Agricultural Product Recommendation System

OptiCrop is a full-stack web application that recommends optimal crops and agricultural products based on soil conditions, weather data, and farm parameters using machine learning.

![OptiCrop Banner](docs/banner.png)

## ✨ Features

- 🌱 **Smart Crop Recommendation** – ML-based crop suggestions based on soil & climate inputs
- 🧪 **Soil Analysis** – Input NPK values, pH, and moisture for tailored advice
- 🌦️ **Weather Integration** – Real-time weather data via OpenWeatherMap API
- 📊 **Dashboard Analytics** – Visual insights on recommendations and trends
- 🔐 **User Authentication** – JWT-based secure login/register
- 📱 **Responsive UI** – Mobile-first React frontend
- 🤖 **AI Chat Assistant** – Claude-powered farming advisor

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| ML Model | Python (scikit-learn), served via Flask |
| Auth | JWT + bcrypt |
| API | OpenWeatherMap, Anthropic Claude |

## 📁 Project Structure

```
OptiCrop/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page-level components
│   │   ├── hooks/        # Custom React hooks
│   │   └── utils/        # Helper functions
│   └── package.json
├── backend/           # Express REST API
│   ├── routes/        # API routes
│   ├── models/        # Mongoose schemas
│   ├── controllers/   # Route logic
│   ├── middleware/    # Auth & validation
│   └── server.js
├── ml_model/          # Python ML service
│   ├── model.py       # Training script
│   ├── app.py         # Flask API
│   └── requirements.txt
├── data/              # Sample datasets
├── docs/              # Documentation
└── docker-compose.yml
```

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- Python ≥ 3.9
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/OptiCrop.git
cd OptiCrop
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
```

### 4. ML Model Setup
```bash
cd ml_model
pip install -r requirements.txt
python model.py          # Train the model
python app.py            # Start Flask server
```

### 5. Docker (All-in-one)
```bash
docker-compose up --build
```

## 🌐 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/opticrop
JWT_SECRET=your_jwt_secret_key
OPENWEATHER_API_KEY=your_openweather_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
ML_SERVICE_URL=http://localhost:5001
```

### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_ANTHROPIC_API_KEY=your_anthropic_api_key
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/recommend` | Get crop recommendation |
| GET | `/api/weather/:city` | Fetch weather data |
| GET | `/api/history` | User recommendation history |
| POST | `/api/chat` | AI farming assistant |

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

## 👨‍💻 Author

Built with ❤️ for smart farming.
