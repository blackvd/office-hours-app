const path = require('path');
const express = require('express');
const { engine } = require('express-handlebars');

const app = express();
const PORT = process.env.PORT || 3000;

/* ------------------------------------------------------------------ */
/*  Handlebars view engine                                            */
/* ------------------------------------------------------------------ */
app.engine(
  'handlebars',
  engine({
    // default layout wraps every page (nav bar lives there)
    defaultLayout: 'main',
    helpers: {
      // used by the nav bar to mark the active link
      eq: (a, b) => a === b,
      year: () => new Date().getFullYear(),
    },
  })
);
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

/* ------------------------------------------------------------------ */
/*  Static assets (CSS)                                                */
/* ------------------------------------------------------------------ */
app.use(express.static(path.join(__dirname, 'public')));

/* ------------------------------------------------------------------ */
/*  Custom middleware: allow access only during working hours         */
/*  Monday–Friday, 09:00–17:00 (inclusive of 9, exclusive of 17)      */
/* ------------------------------------------------------------------ */
function workingHours(req, res, next) {
  // Allow overriding "now" for testing, e.g. ?now=2025-06-10T14:00:00
  const now = req.query.now ? new Date(req.query.now) : new Date();

  const day = now.getDay();   // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  const hour = now.getHours(); // 0–23

  const isWeekday = day >= 1 && day <= 5;
  const isWorkTime = hour >= 9 && hour < 17;

  if (isWeekday && isWorkTime) {
    return next(); // open — continue to the requested page
  }

  // Closed — render a friendly notice with HTTP 503 (Service Unavailable)
  return res.status(503).render('closed', {
    title: 'Closed',
    now: now.toLocaleString('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit' }),
  });
}

// Apply the guard to every route below it
app.use(workingHours);

/* ------------------------------------------------------------------ */
/*  Routes                                                             */
/* ------------------------------------------------------------------ */
app.get('/', (req, res) => {
  res.render('home', { title: 'Home', active: 'home' });
});

app.get('/services', (req, res) => {
  res.render('services', { title: 'Our Services', active: 'services' });
});

app.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Us', active: 'contact' });
});

/* 404 fallback */
app.use((req, res) => {
  res.status(404).render('home', { title: 'Home', active: 'home' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
