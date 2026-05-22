import { useEffect, useState } from 'react';
import { companyService } from '../services/companyService';
import { showToast } from '../components/Toast';
import { Modal } from '../components/Modal';

export default function Empresas() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '' });
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try { setCompanies(await companyService.listar()); }
    catch { showToast('Erro ao carregar empresas', 'error'); }
    finally { setLoading(false); }
  }

  function openModal() { setForm({ name: '', email: '' }); setResult(null); setModal(true); }

  async function handleSave() {
    if (!form.name || !form.email) return showToast('Preencha todos os campos', 'error');
    setSaving(true);
    try {
      const data = await companyService.criar(form);
      setResult(data);
      showToast('Empresa criada com sucesso!');
      load();
    } catch { showToast('Erro ao criar empresa', 'error'); }
    finally { setSaving(false); }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Empresas</div>
        <div className="page-sub">Gerencie as empresas do sistema</div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Todas as empresas ({companies.length})</span>
          <button className="btn btn-primary" onClick={openModal}>+ Nova empresa</button>
        </div>
        {loading ? <div className="loading">Carregando...</div>
          : companies.length === 0
          ? <div className="empty-state">Nenhuma empresa cadastrada</div>
          : <table>
              <thead><tr><th>Nome</th><th>Email</th><th>Status</th><th>Usuário</th></tr></thead>
              <tbody>{companies.map(c => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td style={{color:'var(--muted)'}}>{c.email}</td>
                  <td><span className={`badge ${c.active ? 'badge-green' : 'badge-red'}`}>{c.active ? 'Ativa' : 'Inativa'}</span></td>
                  <td style={{fontSize:'13px',color:'var(--muted)',fontFamily:'monospace'}}>{c.name?.toLowerCase().replace(/\s+/g,'')}</td>
                </tr>
              ))}</tbody>
            </table>
        }
      </div>

      <Modal open={modal} onClose={() => { setModal(false); setResult(null); }} title="Nova empresa">
        {!result ? (
          <>
            <div className="field"><label>Nome da empresa</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ex: Loja da Maria"/></div>
            <div className="field"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="contato@empresa.com"/></div>
            <div style={{display:'flex',gap:'10px',justifyContent:'flex-end'}}>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Criando...' : 'Criar empresa'}</button>
            </div>
          </>
        ) : (
          <div style={{background:'var(--amora-light)',borderRadius:'12px',padding:'20px'}}>
            <div style={{fontWeight:'600',color:'var(--amora)',marginBottom:'14px',fontSize:'15px'}}>✓ Empresa criada!</div>
            <div style={{fontSize:'14px',marginBottom:'8px'}}>Usuário: <strong style={{fontFamily:'monospace'}}>{result.usernameGerado}</strong></div>
            <div style={{fontSize:'14px',marginBottom:'20px'}}>Senha: <strong style={{fontFamily:'monospace'}}>{result.senhaGerada}</strong></div>
            <p style={{fontSize:'12px',color:'var(--muted)'}}>Guarde essas informações e repasse para a empresa.</p>
            <button className="btn btn-primary" style={{marginTop:'16px',width:'100%'}} onClick={() => { setModal(false); setResult(null); }}>Fechar</button>
          </div>
        )}
      </Modal>
    </div>
  );
}