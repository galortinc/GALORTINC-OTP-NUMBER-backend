const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const app = express();

// --- CORS FIX: Allow website to call backend from ANY origin ---
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.options('*', cors());
app.use(express.json());

const API_KEY = process.env.FIVESIM_API_KEY || process.env.FIVESIM_KEY || '';
const FIVESIM_BASE = 'https://5sim.net/v1';

async function call5sim(path, method='GET', body=null) {
  const opts = { method, headers: { 'Authorization': `Bearer ${API_KEY}`, 'Accept': 'application/json', 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const r = await fetch(FIVESIM_BASE + path, opts);
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: r.status, data };
}

// Public process health only; does not test providers or expose credentials.
app.get('/health', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.status(200).json({ status: 'ok' });
});

app.get('/', (req,res)=>res.json({ ok:true, service:'NumberVault Backend', time:new Date().toISOString() }));
app.get('/api/health', (req,res)=>res.json({ ok:true, hasKey: !!API_KEY, time:new Date().toISOString() }));
app.get('/api/profile', async (req,res)=>{
  if(!API_KEY) return res.status(500).json({ error:'No API key' });
  const { status, data } = await call5sim('/user/profile');
  res.status(status).json(data);
});
app.get('/api/balance', async (req,res)=>{
  if(!API_KEY) return res.status(500).json({ error:'No API key' });
  const { status, data } = await call5sim('/user/profile');
  res.status(status).json(data);
});
app.get('/api/prices', async (req,res)=>{
  const country = req.query.country || '';
  const { status, data } = await call5sim(`/guest/prices?country=${country}`);
  res.status(status).json(data);
});
app.get('/api/products', async (req,res)=>{
  const { status, data } = await call5sim('/guest/products');
  res.status(status).json(data);
});
app.post('/api/buy', async (req,res)=>{
  const { country, product, operator } = req.body || {};
  if(!API_KEY) return res.status(500).json({ error:'No API key' });
  const { status, data } = await call5sim(`/user/buy/activation/${country}/${operator||'any'}/${product}`, 'GET');
  res.status(status).json(data);
});
app.get('/api/check/:id', async (req,res)=>{
  const { status, data } = await call5sim(`/user/check/${req.params.id}`);
  res.status(status).json(data);
});
app.get('/api/sms/:id', async (req,res)=>{
  const { status, data } = await call5sim(`/user/check/${req.params.id}`);
  res.status(status).json(data);
});
app.get('/api/cancel/:id', async (req,res)=>{
  const { status, data } = await call5sim(`/user/cancel/${req.params.id}`);
  res.status(status).json(data);
});
app.get('/api/finish/:id', async (req,res)=>{
  const { status, data } = await call5sim(`/user/finish/${req.params.id}`);
  res.status(status).json(data);
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, ()=>console.log('Backend running on port '+PORT));
