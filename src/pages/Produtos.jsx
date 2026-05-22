import { useEffect, useState } from 'react';
import { productService } from '../services/productService';
import { showToast } from '../components/Toast';
import { Modal } from '../components/Modal';

const fmt = v => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
const empty = { name: '', price: '', stock: '' };

export default function Produtos() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);
  useEffect(() => {
    setFiltered(products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())));
  }, [search, products]);

  async function load() {
    setLoading(true);
    try { const data = await productService.listar(); setProducts(data); }
    catch { showToast('Erro ao carregar produtos', 'error'); }
    finally { setLoading(false); }
  }

  function openNew() { setEditing(null); setForm(empty); setModal(true); }
  function openEdit(p) { setEditing(p); setForm({ name: p.name, price: p.price, stock: p.stock }); setModal(true); }

  async function handleSave() {
    if (!form.name || !form.price || form.stock === '') return showToast('Preencha todos os campos', 'error');
    setSaving(true);
    try {
      const body = { name: form.name, price: parseFloat(form.price), stock: parseInt(form.stock) };
      if (editing) await productService.atualizar(editing.id, body);
      else await productService.criar(body);
      showToast(editing ? 'Produto atualizado!' : 'Produto criado!');
      setModal(false); load();
    } catch { showToast('Erro ao salvar', 'error'); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Excluir este produto?')) return;
    try { await productService.excluir(id); showToast('Produto excluído!'); load(); }
    catch { showToast('Erro ao excluir', 'error'); }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Produtos</div>
        <div className="page-sub">Gerencie seu catálogo de produtos</div>
      </div>

      <div className="card">
        <div className="card-header">
          <input
            style={{padding:'8px 14px',border:'1.5px solid var(--border)',borderRadius:'10px',fontSize:'14px',width:'260px',outline:'none'}}
            placeholder="Buscar produto..." value={search} onChange={e => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={openNew}>+ Novo produto</button>
        </div>

        {loading ? <div className="loading">Carregando...</div> : filtered.length === 0
          ? <div className="empty-state">Nenhum produto encontrado</div>
          : <table>
              <thead><tr><th>Nome</th><th>Preço</th><th>Estoque</th><th>Status</th><th>Ações</th></tr></thead>
              <tbody>{filtered.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td>{fmt(p.price)}</td>
                  <td>{p.stock}</td>
                  <td><span className={`badge ${p.stock === 0 ? 'badge-red' : p.stock <= 5 ? 'badge-orange' : 'badge-green'}`}>
                    {p.stock === 0 ? 'Sem estoque' : p.stock <= 5 ? 'Estoque baixo' : 'OK'}
                  </span></td>
                  <td><div className="action-btns">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Editar</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Excluir</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
        }
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Editar produto' : 'Novo produto'}>
        <div className="field"><label>Nome</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nome do produto"/></div>
        <div className="field"><label>Preço (R$)</label><input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="0,00"/></div>
        <div className="field"><label>Estoque</label><input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} placeholder="0"/></div>
        <div style={{display:'flex',gap:'10px',justifyContent:'flex-end',marginTop:'8px'}}>
          <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
        </div>
      </Modal>
    </div>
  );
}