# 🛡️ Phishing Awareness and Detection Platform

A full-stack cybersecurity awareness web application designed to help users identify phishing emails, detect suspicious URLs, and improve their knowledge of online security through interactive quizzes and awareness tools.

## 📌 About the Project

The Phishing Awareness and Detection Platform is developed to educate users about phishing attacks and online threats. It provides educational email examples, suspicious URL analysis, cybersecurity quizzes, and a results dashboard to monitor user performance.

The platform helps users recognize phishing indicators and practice safe browsing habits.

## 🎯 Objectives

- Educate users about phishing attacks.
- Identify suspicious URLs and phishing indicators.
- Analyze suspicious email patterns.
- Improve cybersecurity awareness through quizzes.
- Track user scores and learning progress.
- Promote safe internet usage.

## ✨ Features

### 🔹 Main Features
- **Email Examples** – View legitimate and phishing email examples.
- **Suspicious URL Checker** – Analyze URLs for phishing indicators.
- **Awareness Quiz** – Test cybersecurity knowledge with interactive quizzes.
- **Results Dashboard** – View quiz scores and performance.
- **URL Analysis** – Identify suspicious URL patterns.
- **Email Pattern Checking** – Detect common phishing email indicators.
- **Score Management** – Store and manage quiz results.

### 🔹 Extra Features
- User Registration and Login
- JWT Authentication
- Password Hashing
- Phishing Risk Score (Low / Medium / High)
- Phishing Awareness Tips
- Educational Phishing Simulation
- Quiz Timer
- Quiz Leaderboard
- User Progress Tracking
- Detection History
- Admin Dashboard
- Dark Mode
- Responsive UI

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| HTML5 | Web structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Git & GitHub | Version control |

## 🏗️ Project Structure

```text
Phishing-Awareness-Detection-Platform/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── context/
│       ├── assets/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
```

### 2. Navigate to the Project Folder

```bash
cd Phishing-Awareness-Detection-Platform
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
```

### 4. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Do not upload the `.env` file to GitHub.

### 6. Run the Backend

```bash
cd server
npm run dev
```

### 7. Run the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

## 🔐 Security

- JWT-based authentication
- Password hashing using bcrypt
- Secure input validation
- Safe URL validation
- Suspicious URL analysis without automatically opening links
- Environment variables for sensitive credentials

## 📊 Expected Outcome

The platform provides an interactive cybersecurity learning environment where users can understand phishing attacks, analyze suspicious URLs, identify phishing email patterns, take awareness quizzes, and monitor their progress.

## 🚀 Future Enhancements

- Advanced phishing detection using machine learning
- Threat intelligence API integration
- Browser extension for suspicious URL checking
- Enhanced email analysis

## 👩‍💻 Developer

**Hemalatha K**

Full Stack Developer

GitHub: [hemakandhasamy18-hema](https://github.com/hemakandhasamy18-hema)

## 📄 License

This project is developed for educational and academic purposes.

---

⭐ If you find this project useful, consider giving it a star!
