import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory "database"
  let mealLogs = [
    { id: 1, userId: 'user1', name: '홍길동', company: '개발팀', mealType: '중식', checkInAt: new Date().toISOString() }
  ];

  // API Routes
  app.get("/api/stats", (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const todayLogs = mealLogs.filter(log => log.checkInAt.startsWith(today));
    
    // Group by hour for chart
    const hourlyStats = Array.from({ length: 6 }, (_, i) => {
      const hour = 8 + i;
      const count = todayLogs.filter(log => {
        const logHour = new Date(log.checkInAt).getHours();
        return logHour === hour;
      }).length;
      return { time: `${hour.toString().padStart(2, '0')}:00`, count };
    });

    res.json({
      totalToday: todayLogs.length,
      guestCount: Math.floor(todayLogs.length * 0.1), // Mock guest ratio
      hourlyStats,
      recentLogs: todayLogs.slice(-5).reverse()
    });
  });

  app.post("/api/check-in", (req, res) => {
    const { userId, name, company, mealType } = req.body;
    
    // Simple duplicate check for the same meal type today
    const today = new Date().toISOString().split('T')[0];
    const isDuplicate = mealLogs.some(log => 
      log.userId === userId && 
      log.mealType === mealType && 
      log.checkInAt.startsWith(today)
    );

    if (isDuplicate) {
      return res.status(400).json({ error: "이미 오늘 해당 끼니를 드셨습니다." });
    }

    const newLog = {
      id: mealLogs.length + 1,
      userId: userId || 'guest_' + Date.now(),
      name: name || '비회원',
      company: company || '기타',
      mealType: mealType || '중식',
      checkInAt: new Date().toISOString()
    };

    mealLogs.push(newLog);
    res.status(201).json(newLog);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
