import { useEffect, useState } from 'react';
import { productService } from '../services/productService';
import { saleService } from '../services/saleService';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const fmt = v => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
const fmtDate = d => new Date(d).toLocaleString('pt-BR');

export default function Dashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productService.listar(), saleService.listar()])
      .then(([p, s]) => { setProducts(p); setSales(s); })
      .finally(() => setLoading(false));
  }, []);

  const totalStock = products.reduce((s, p) => s + (p.stock || 0), 0);
  const totalSales = sales.reduce((s, v) => s + Number(v.total || 0), 0);
  const lowStock = products.filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const recentSales = [...sales].reverse().slice(0, 5);

  if (loading) return <div className="loading">Carregando dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Olá, {user?.username} 👋</div>
        <div className="page-sub">Aqui está o resumo do seu estoque</div>
      </div>

      <div className="dash-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{background:'var(--amora-light)',color:'var(--amora)'}}>◫</div>
          <div className="stat-label">Produtos</div>
          <div className="stat-value">{products.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'var(--success-light)',color:'var(--success)'}}>◈</div>
          <div className="stat-label">Vendas</div>
          <div className="stat-value">{sales.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'var(--warning-light)',color:'var(--warning)'}}>▣</div>
          <div className="stat-label">Estoque total</div>
          <div className="stat-value">{totalStock}</div>
          <div className="stat-sub">unidades</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'#e6f1fb',color:'#185FA5'}}>$</div>
          <div className="stat-label">Total vendido</div>
          <div className="stat-value" style={{fontSize:'18px'}}>{fmt(totalSales)}</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header"><span className="card-title">⚠ Estoque baixo</span></div>
          {lowStock.length === 0
            ? <div className="empty-state">Todos os produtos com estoque adequado ✓</div>
            : <table>
                <thead><tr><th>Produto</th><th>Estoque</th><th>Status</th></tr></thead>
                <tbody>{lowStock.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.stock}</td>
                    <td><span className={`badge ${p.stock === 0 ? 'badge-red' : 'badge-orange'}`}>
                      {p.stock === 0 ? 'Sem estoque' : 'Baixo'}
                    </span></td>
                  </tr>
                ))}</tbody>
              </table>
          }
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Últimas vendas</span></div>
          {recentSales.length === 0
            ? <div className="empty-state">Nenhuma venda ainda</div>
            : <table>
                <thead><tr><th>#</th><th>Data</th><th>Total</th></tr></thead>
                <tbody>{recentSales.map(s => (
                  <tr key={s.id}>
                    <td><span className="badge badge-purple">#{s.id}</span></td>
                    <td style={{fontSize:'13px',color:'var(--muted)'}}>{fmtDate(s.createdAt)}</td>
                    <td><strong>{fmt(s.total)}</strong></td>
                  </tr>
                ))}</tbody>
              </table>
          }
        </div>
      </div>
    </div>
  );
}