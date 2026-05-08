import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Home,
  PlusCircle,
  BarChart3,
  User,
  LogOut,
  Trash2,
  Pencil,
  WalletCards,
  Users
} from 'lucide-react';
import { format } from 'date-fns';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function money(value) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY'
  }).format(value || 0);
}

async function request(path, options = {}) {
  const token = sessionStorage.getItem('token');

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'İşlem başarısız');
  }

  return data;
}

function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem('user') || 'null')
  );

  const [page, setPage] = useState('dashboard');

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Deva Teknik Servis</p>
          <h1>
            {page === 'dashboard'
              ? 'Genel Durum'
              : page === 'transactions'
              ? 'Gelir Gider'
              : page === 'reports'
              ? 'Raporlar'
              : 'Profil'}
          </h1>
        </div>

        <div className="avatar">{user.fullName?.[0] || 'D'}</div>
      </header>

      <main className="content">
        {page === 'dashboard' && <Dashboard setPage={setPage} />}
        {page === 'transactions' && <Transactions />}
        {page === 'reports' && <Reports />}
        {page === 'profile' && <Profile user={user} setUser={setUser} />}
      </main>

      <nav className="bottom-nav">
        <button
          type="button"
          className={page === 'dashboard' ? 'active' : ''}
          onClick={() => setPage('dashboard')}
        >
          <Home size={20} />
          <span>Ana Sayfa</span>
        </button>

        <button
          type="button"
          className={page === 'transactions' ? 'active' : ''}
          onClick={() => setPage('transactions')}
        >
          <PlusCircle size={20} />
          <span>İşlemler</span>
        </button>

        <button
          type="button"
          className={page === 'reports' ? 'active' : ''}
          onClick={() => setPage('reports')}
        >
          <BarChart3 size={20} />
          <span>Rapor</span>
        </button>

        <button
          type="button"
          className={page === 'profile' ? 'active' : ''}
          onClick={() => setPage('profile')}
        >
          <User size={20} />
          <span>Profil</span>
        </button>
      </nav>
    </div>
  );
}

function Login({ onLogin }) {
  const [form, setForm] = useState({
    username: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form)
      });

      sessionStorage.setItem('token', data.token);
      sessionStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-badge">
          <WalletCards size={34} />
        </div>

        <p className="eyebrow">Beyaz Eşya Teknik Servisi</p>
        <h1>Deva Teknik Servis</h1>
        <p className="muted">
          İki ortak için güvenli gelir-gider takip paneli.
        </p>

        <form onSubmit={submit} className="form">
          <label>
            Kullanıcı Adı
            <input
              value={form.username}
              onChange={e =>
                setForm({
                  ...form,
                  username: e.target.value
                })
              }
            />
          </label>

          <label>
            Şifre
            <input
              type="password"
              value={form.password}
              onChange={e =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
            />
          </label>

          {error && <div className="error">{error}</div>}

          <button className="primary" disabled={loading}>
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ setPage }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');

    try {
      const summary = await request('/dashboard/summary');
      setData(summary);
    } catch (err) {
      setError(err.message || 'Ana sayfa verileri yüklenemedi.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return (
      <div className="panel">
        <h3>Ana sayfa yüklenemedi</h3>
        <p className="muted">
          Backend açık mı kontrol et. Server terminalinde <b>npm run dev</b>{' '}
          çalışıyor olmalı.
        </p>
        <p className="error">{error}</p>
        <button type="button" className="primary full" onClick={load}>
          Tekrar Dene
        </button>
      </div>
    );
  }

  if (!data) return <Skeleton />;

  return (
    <>
      <section className="hero-card">
        <p>Net Kasa</p>
        <h2>{money(data.net)}</h2>
        <span>
          Bu ay gelir: {money(data.monthIncome)} · gider:{' '}
          {money(data.monthExpense)}
        </span>
      </section>

      <div className="grid two">
        <Stat title="Toplam Gelir" value={money(data.totalIncome)} positive />
        <Stat title="Toplam Gider" value={money(data.totalExpense)} />
        <Stat title="Bugün Gelir" value={money(data.todayIncome)} positive />
        <Stat title="Bugün Gider" value={money(data.todayExpense)} />
      </div>

      <PartnerTotals
  partners={[
    {
      fullName: 'İsmail Kekeç',
      income: data.partnerTotals?.find(p => p.fullName === 'İsmail Kekeç')?.income || 0,
      expense: data.partnerTotals?.find(p => p.fullName === 'İsmail Kekeç')?.expense || 0,
      net: data.partnerTotals?.find(p => p.fullName === 'İsmail Kekeç')?.net || 0
    },
    {
      fullName: 'Aykut Zayim',
      income: data.partnerTotals?.find(p => p.fullName === 'Aykut Zayim')?.income || 0,
      expense: data.partnerTotals?.find(p => p.fullName === 'Aykut Zayim')?.expense || 0,
      net: data.partnerTotals?.find(p => p.fullName === 'Aykut Zayim')?.net || 0
    }
  ]}
/>

      <button
        type="button"
        className="primary full"
        onClick={() => setPage('transactions')}
      >
        Yeni Gelir / Gider Ekle
      </button>

      <h3>Son İşlemler</h3>

      <div className="list">
        {(data.lastItems || []).map(i => (
          <TransactionRow key={i._id} item={i} />
        ))}
      </div>
    </>
  );
}

function PartnerTotals({ partners }) {
  if (!partners.length) return null;

  return (
    <section className="panel">
      <div className="section-title">
        <Users size={18} />
        <h3>Ortaklara Göre Durum</h3>
      </div>

      <div className="partner-list">
        {partners.map(p => (
          <div className="partner-card" key={p.userId || p.username || p.fullName}>
            <strong>{p.fullName}</strong>
            <span>
              Gelir: <b className="green">{money(p.income)}</b>
            </span>
            <span>
              Gider: <b className="red">{money(p.expense)}</b>
            </span>
            <span>
              Net:{' '}
              <b className={p.net >= 0 ? 'green' : 'red'}>
                {money(p.net)}
              </b>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stat({ title, value, positive }) {
  return (
    <div className="stat">
      <span>{title}</span>
      <strong className={positive ? 'green' : 'red'}>{value}</strong>
    </div>
  );
}

function Skeleton() {
  return <div className="skeleton">Veriler yükleniyor...</div>;
}

function Transactions() {
  const empty = {
    type: 'income',
    amount: '',
    category: 'Servis Ücreti',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd')
  };

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const data = await request('/transactions');
      setItems(data);
    } catch (e) {
      setMsg(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    setMsg('');

    try {
      if (editing) {
        await request(`/transactions/${editing}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
      } else {
        await request('/transactions', {
          method: 'POST',
          body: JSON.stringify(form)
        });
      }

      setForm(empty);
      setEditing(null);
      await load();
      setMsg('Kayıt başarıyla kaydedildi.');
    } catch (err) {
      setMsg(err.message);
    }
  }

  function edit(i) {
    setEditing(i._id);

    setForm({
      type: i.type,
      amount: i.amount,
      category: i.category,
      description: i.description,
      date: format(new Date(i.date), 'yyyy-MM-dd')
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  async function del(id) {
    if (confirm('Bu kayıt silinsin mi?')) {
      await request(`/transactions/${id}`, {
        method: 'DELETE'
      });

      load();
    }
  }

  return (
    <>
      <form className="panel form" onSubmit={save}>
        <div className="segmented">
          <button
            type="button"
            className={form.type === 'income' ? 'selected' : ''}
            onClick={() => setForm({ ...form, type: 'income' })}
          >
            Gelir
          </button>

          <button
            type="button"
            className={form.type === 'expense' ? 'selected' : ''}
            onClick={() => setForm({ ...form, type: 'expense' })}
          >
            Gider
          </button>
        </div>

        <label>
          Tutar
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
          />
        </label>

        <label>
          Kategori
          <input
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
          />
        </label>

        <label>
          Açıklama
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Örn: Çamaşır makinesi servis ücreti"
          />
        </label>

        <label>
          Tarih
         <input
         type="date"
         max={new Date().toISOString().split('T')[0]}
         value={form.date}
         onChange={(e) => setForm({ ...form, date: e.target.value })}
/>
        </label>

        <button className="primary">
          {editing ? 'Güncelle' : 'Kaydet'}
        </button>

        {msg && <p className="info">{msg}</p>}
      </form>

      <h3>Tüm Kayıtlar</h3>

      <div className="list">
        {items.map(i => (
          <TransactionRow
            key={i._id}
            item={i}
            actions={
              <>
                <button type="button" onClick={() => edit(i)}>
                  <Pencil size={16} />
                </button>

                <button type="button" onClick={() => del(i._id)}>
                  <Trash2 size={16} />
                </button>
              </>
            }
          />
        ))}
      </div>
    </>
  );
}

function TransactionRow({ item, actions }) {
  return (
    <div className="row">
      <div>
        <strong>{item.category}</strong>
        <small>
          {format(new Date(item.date), 'dd.MM.yyyy')} ·{' '}
          {item.createdBy?.fullName || 'Kullanıcı'}
        </small>
        <p>{item.description}</p>
      </div>

      <div className="row-end">
        <b className={item.type === 'income' ? 'green' : 'red'}>
          {item.type === 'income' ? '+' : '-'} {money(item.amount)}
        </b>

        <div className="actions">{actions}</div>
      </div>
    </div>
  );
}

function Reports() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    async function loadReports() {
      try {
        const data = await request('/transactions');
        setItems(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadReports();
  }, []);

  const totals = useMemo(
    () =>
      items.reduce(
        (a, i) => {
          a[i.type] += i.amount;
          return a;
        },
        {
          income: 0,
          expense: 0
        }
      ),
    [items]
  );

  const byPartner = useMemo(() => {
    const map = {};

    items.forEach(i => {
      const key = i.createdBy?._id || i.createdBy?.username || 'unknown';

      if (!map[key]) {
        map[key] = {
          userId: key,
          fullName: i.createdBy?.fullName || 'Kullanıcı',
          username: i.createdBy?.username,
          income: 0,
          expense: 0
        };
      }

      map[key][i.type] += i.amount;
    });

    return Object.values(map).map(p => ({
      ...p,
      net: p.income - p.expense
    }));
  }, [items]);

  return (
    <>
      <section className="hero-card">
        <p>Rapor Özeti</p>
        <h2>{money(totals.income - totals.expense)}</h2>
        <span>Toplam {items.length} kayıt</span>
      </section>

      <div className="grid two">
        <Stat title="Gelir" value={money(totals.income)} positive />
        <Stat title="Gider" value={money(totals.expense)} />
      </div>

      <PartnerTotals partners={byPartner} />
    </>
  );
}

function Profile({ user, setUser }) {
  function logout() {
    sessionStorage.clear();
    setUser(null);
  }

  return (
    <div className="panel profile">
      <div className="avatar large">{user.fullName?.[0]}</div>
      <h2>{user.fullName}</h2>
      <p className="muted">@{user.username}</p>

      <button className="danger" onClick={logout}>
        <LogOut size={18} /> Çıkış Yap
      </button>

      <div className="install-note">
        <strong>iPhone Kurulum:</strong>
        <br />
        Safari’den siteyi aç → Paylaş → Ana Ekrana Ekle.
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);