# 🤖 AI Interview Simulator

An AI-powered interview preparation platform that simulates real interview experiences using the Google Gemini API. It helps users practice HR and technical interviews, analyze their answers, and receive personalized feedback to improve performance.

---

## 🚀 Features

* 🎯 AI-generated interview questions (HR & Technical)
* 🧠 Smart answer analysis (clarity, accuracy, confidence)
* 📊 Detailed feedback with improvement suggestions
* 🎤 Optional voice input (speech-to-text)
* 🔄 Dynamic question generation based on role and difficulty
* 📈 Real-time evaluation system

---

## 🛠️ Tech Stack

* **Frontend:** Next.js, React, TypeScript
* **Backend:** Next.js API Routes
* **AI Integration:** Google Gemini API
* **Styling:** CSS / Tailwind (if used)

---

## 🤖 Gemini API Integration

This project uses the Google Gemini API to:

* Generate interview questions dynamically
* Evaluate user responses
* Provide structured feedback and scoring

---

## 📂 Project Structure

```
ai-interview-simulator/
│── src/
│   ├── app/
│   │   ├── api/gemini/route.ts   # Gemini API route
│   │   ├── interview/page.tsx    # Interview UI
│   ├── lib/
│   │   └── gemini.ts             # AI logic
│── public/
│── package.json
│── tsconfig.json
│── .env.local
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```
git clone https://github.com/your-username/ai-interview-simulator.git
cd ai-interview-simulator
```

### 2️⃣ Install dependencies

```
npm install
```

### 3️⃣ Add environment variables

Create a `.env.local` file and add:

```
GEMINI_API_KEY=your_api_key_here
```

👉 Get your API key: https://aistudio.google.com/app/apikey

---

### 4️⃣ Run the project

```
npx next dev
```

Open in browser:

```
http://localhost:3000
```

---

## 🧪 How It Works

1. User selects role, mode, and difficulty
2. AI generates interview questions
3. User submits answers (text/voice)
4. AI analyzes the response
5. Feedback and scores are displayed

---

## 🎯 Use Cases

* Students preparing for placements
* Job seekers practicing interviews
* Improving communication and confidence
* Self-evaluation and learning

---

## 🚧 Future Enhancements

* 📊 Performance dashboard with analytics
* 📄 Downloadable PDF report
* 🎥 Video-based interview simulation
* 🔁 Follow-up question system
* 🌐 Multi-language support

---

## 🤝 Contributing

Contributions are welcome! Feel free to fork this repo and submit a pull request.

---

## 📜 License

This project is open-source and available under the MIT License.

---

## 💡 Acknowledgements

* Google Gemini API for AI capabilities
* Next.js for full-stack development support

---

## ⭐ If you like this project

Give it a ⭐ on GitHub and share it with others!
