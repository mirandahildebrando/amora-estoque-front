import { useEffect, useState } from 'react';
import { productService } from '../services/productService';
import { saleService } from '../services/saleService';
import { showToast } from '../components/Toast';
import './Vendas.css';

const fmt = v => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
const fmtDate = d => new Date(d).toLocaleString('pt-BR');

export default function Vendas() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([productService.listar(), saleService.listar()]);
      setProducts(p.filter(x => x.stock > 0));
      setSales([...s].reverse());
    } catch { showToast('Erro ao carregar', 'error'); }
    finally { setLoading(false); }
  }

  function changeQty(product, delta) {
    setCart(prev => {
      const cur = prev[product.id]?.qty || 0;
      const next = Math.max(0, Math.min(cur + delta, product.stock));
      if (next === 0) { const { [product.id]: _, ...rest } = prev; return rest; }
      return { ...prev, [product.id]: { qty: next, price: product.price, name: product.name } };
    });
  }

  const cartItems = Object.entries(cart).map(([id, v]) => ({ id, ...v }));
  const total = cartItems.reduce((s, i) => s + i.qty * Number(i.price), 0);

  async function confirmSale() {
    if (cartItems.length === 0) return showToast('Adicione produtos ao carrinho', 'error');
    setConfirming(true);
    try {
      await saleService.criar({ items: cartItems.map(i => ({ product: { id: Number(i.id) }, quantity: i.qty })) });
      showToast('Venda registrada com sucesso!');
      setCart({});
      load();
    } catch (e) { showToast(e.message || 'Erro ao registrar venda', 'error'); }
    finally { setConfirming(false); }
  }

  const totalVendido = sales.reduce((s, v) => s + Number(v.total || 0), 0);

  if (loading) return <div className="loading">Carregando...</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Vendas</div>
        <div className="page-sub">Registre vendas e acompanhe o histórico</div>
      </div>

      <div className="vendas-layout">
        <div>
          <div className="card" style={{marginBottom:'20px'}}>
            <div className="card-header"><span className="card-title">Produtos disponíveis</span></div>
            {products.length === 0
              ? <div className="empty-state">Nenhum produto com estoque</div>
              : products.map(p => (
                <div key={p.id} className="product-row">
                  <div>
                    <div className="product-row-name">{p.name}</div>
                    <div className="product-row-info">{fmt(p.price)} · Estoque: {p.stock}</div>
                  </div>
                  <div className="qty-ctrl">
                    <button className="qty-btn" onClick={() => changeQty(p, -1)}>−</button>
                    <span className="qty-num">{cart[p.id]?.qty || 0}</span>
                    <button className="qty-btn" onClick={() => changeQty(p, 1)}>+</button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        <div>
          <div className="card sale-summary">
            <div className="card-header"><span className="card-title">Carrinho</span></div>
            <div style={{padding:'16px 20px'}}>
              {cartItems.length === 0
                ? <div style={{color:'var(--muted)',fontSize:'14px',padding:'8px 0'}}>Nenhum item</div>
                : cartItems.map(i => (
                  <div key={i.id} className="cart-line">
                    <span>{i.name} x{i.qty}</span>
                    <span>{fmt(i.qty * Number(i.price))}</span>
                  </div>
                ))
              }
              <div className="cart-total">
                <span>Total</span>
                <span>{fmt(total)}</span>
              </div>
              <button className="btn btn-success" style={{width:'100%',padding:'13px',marginTop:'16px',fontSize:'15px'}} onClick={confirmSale} disabled={confirming || cartItems.length === 0}>
                {confirming ? 'Registrando...' : 'Confirmar venda'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{marginTop:'24px'}}>
        <div className="card-header">
          <span className="card-title">Histórico de vendas</span>
          <span style={{fontSize:'14px',fontWeight:'600',color:'var(--success)'}}>Total: {fmt(totalVendido)}</span>
        </div>
        {sales.length === 0
          ? <div className="empty-state">Nenhuma venda realizada</div>
          : <table>
              <thead><tr><th>#</th><th>Data</th><th>Itens</th><th>Total</th></tr></thead>
              <tbody>{sales.map(s => (
                <tr key={s.id}>
                  <td><span className="badge badge-purple">#{s.id}</span></td>
                  <td style={{fontSize:'13px',color:'var(--muted)'}}>{fmtDate(s.createdAt)}</td>
                  <td>{s.items?.length || '—'} {s.items?.length === 1 ? 'item' : 'itens'}</td>
                  <td><strong>{fmt(s.total)}</strong></td>
                </tr>
              ))}</tbody>
            </table>
        }
      </div>
    </div>
  );
}