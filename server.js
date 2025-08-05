// File: server.js
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
// 👉 Nếu port Next.js của học viên khác 3000 hãy đổi lại thành port phù hợp
app.use(cors({ credentials: true, origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(cookieParser());

// Phục vụ các file tĩnh từ thư mục 'public' của backend
app.use(express.static(path.join(__dirname, 'public')));

const SECRET_KEY = 'letdiv-exam-secret-2025';
const PORT = 8080;

// --- Database Mô Phỏng ---
const moviesData = [
  { id: 1, title: 'Inception', director: 'Christopher Nolan', year: 2010, image: '/images/inception.jpg' },
  { id: 2, title: 'The Matrix', director: 'Wachowskis', year: 1999, image: '/images/matrix.jpg' },
  { id: 3, title: 'Parasite', director: 'Bong Joon Ho', year: 2019, image: '/images/parasite.jpg' },
];
let reviews = [
  { id: 1, movieId: 1, userId: 1, username: 'Chris', rating: 5, comment: 'Mind-bending plot!' },
  { id: 2, movieId: 1, userId: 2, username: 'Alex', rating: 4, comment: 'A bit complex, but amazing.' },
];
let nextReviewId = 3;

// --- Middleware Xác Thực ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Lấy token từ "Bearer <token>"

  if (token == null) return res.sendStatus(401); // Không có token

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403); // Token không hợp lệ
    req.user = user;
    next();
  });
};

// --- API Endpoints ---
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'user@letdiv.com' && password === '123456') {
    const user = { id: 1, email };
    const accessToken = jwt.sign(user, SECRET_KEY, { expiresIn: '5h' });
    res.json({ accessToken });
  } else {
    res.status(401).send('Email hoặc mật khẩu không đúng.');
  }
});

app.get('/api/movies', (req, res) => {
  console.log(`[${new Date().toLocaleTimeString()}] GET /api/movies called`);
  const fullUrlMovies = moviesData.map(movie => ({
    ...movie,
    image: `${req.protocol}://${req.get('host')}${movie.image}`
  }));
  res.json(fullUrlMovies);
});

app.get('/api/movies/:id', (req, res) => {
  const movie = moviesData.find(m => m.id === parseInt(req.params.id));
  if (movie) {
    const movieWithFullUrl = {
      ...movie,
      image: `${req.protocol}://${req.get('host')}${movie.image}`
    };
    res.json(movieWithFullUrl);
  } else {
    res.status(404).send('Không tìm thấy phim.');
  }
});

app.get('/api/reviews/:movieId', (req, res) => {
  const movieId = parseInt(req.params.movieId);
  const movieReviews = reviews.filter(r => r.movieId === movieId);
  res.json(movieReviews);
});

app.post('/api/reviews', authenticateToken, (req, res) => {
  const { movieId, rating, comment } = req.body;
  if (!movieId || !rating || !comment) {
    return res.status(400).send('Thông tin không đầy đủ.');
  }
  const newReview = { id: nextReviewId++, movieId, rating, comment, userId: req.user.id, username: 'Student' };
  reviews.push(newReview);
  console.log(`[${new Date().toLocaleTimeString()}] POST /api/reviews - Added:`, newReview);
  res.status(201).json(newReview);
});

app.listen(PORT, () => {
  console.log(`Backend Express đang chạy trên <http://localhost:${PORT}>`);
});
