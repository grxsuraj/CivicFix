# CivicFix 🚀

CivicFix is a smart civic issue reporting platform that enables citizens to report local problems such as potholes, garbage dumps, broken streetlights, water leakage, and other public infrastructure issues.

The platform allows users to:

* Report civic issues with details and images
* Track complaints
* Store reports in a database
* Improve communication between citizens and authorities
* Use AI-powered categorization for issue analysis

## Features

✅ User-friendly interface

✅ Complaint submission system

✅ Image upload support

✅ SQLite database integration

✅ AI-powered issue classification (Google Gemini)

✅ Real-time issue management

---

## Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* SQLite

### AI Integration

* Google Gemini API

---

## Project Structure

```text
civicfix/
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── main.js
│   │   └── report.js
│   ├── index.html
│   └── report.html
├── uploads/
├── database.js
├── server.js
├── package.json
├── .gitignore
└── .env
```

## Installation

1. Clone the repository

```bash
git clone https://github.com/grxsuraj/CivicFix.git
```

2. Navigate to project directory

```bash
cd CivicFix
```

3. Install dependencies

```bash
npm install
```

4. Create a `.env` file

```env
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

5. Start the server

```bash
node server.js
```

6. Open browser

```text
http://localhost:3000
```

---

## Future Enhancements

* User Authentication
* Admin Dashboard
* Complaint Status Tracking
* Geo-location Integration
* Mobile Application
* Government Department Routing

---

## Author

**Suraj Pathan**

GitHub: https://github.com/grxsuraj

---

## License

This project is developed for educational and hackathon purposes.
