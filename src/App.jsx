import { useState, useEffect } from 'react'
import { FaShoppingCart, FaWhatsapp, FaSearch, FaArrowLeft, FaChevronDown, FaTimes, FaInstagram, FaTiktok } from 'react-icons/fa';
import './App.css'

// ID de tu hoja de cálculo
const SHEET_ID = '1B2okZguMR8gtWnc5YuTAxeuHGS1bpML9dZi-lJWo_no';
const SHEET_NAME = 'PRODUCTOS';

function App() {
  const [inventory, setInventory] = useState([]);
  const [filteredInventory, setFilteredInventory] = useState([]);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState('Todos');
  const [view, setView] = useState('home'); 
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);

  // --- CARGA DE DATOS ---
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${SHEET_NAME}`);
        const text = await res.text();
        const json = JSON.parse(text.substring(47).slice(0, -2));
        
        const data = json.table.rows.map(row => ({
          id: row.c[0]?.v || 'ID-'+Math.random(),
          name: row.c[1]?.v || 'Producto',
          desc: row.c[2]?.v || 'Descripción detallada próximamente.',
          price: row.c[3]?.v || 0,
          image: row.c[4]?.v || 'https://via.placeholder.com/300',
          stock: row.c[5]?.v || 0,
          cat: row.c[6]?.v || 'Otros'
        }));
        setInventory(data);
        setFilteredInventory(data);
        setLoading(false);
      } catch (error) {
        console.error("Error cargando:", error);
      }
    };
    fetchProducts();
  }, []);

  // --- FILTROS ---
  useEffect(() => {
    let result = inventory;
    if (category !== 'Todos') result = result.filter(p => p.cat === category);
    if (searchTerm !== '') result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    setFilteredInventory(result);
  }, [category, searchTerm, inventory]);

  // --- CARRITO ---
  const addToCart = (product, e) => {
    if(e) e.stopPropagation();
    const exists = cart.find(x => x.id === product.id);
    if (exists) {
      if (exists.qty < product.stock) {
        setCart(cart.map(x => x.id === product.id ? { ...x, qty: x.qty + 1 } : x));
      } else {
        alert("⚠️ Stock máximo alcanzado");
      }
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const changeQty = (id, delta) => {
    const item = cart.find(x => x.id === id);
    const orig = inventory.find(x => x.id === id);
    if (delta > 0 && item.qty >= orig.stock) return alert("⚠️ Sin stock extra");
    const newCart = cart.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0);
    setCart(newCart);
  };

  const totalCart = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);

  const checkout = (method) => {
    if (cart.length === 0) return alert("Carrito vacío");
    let msg = `Hola Ángel Barber, pedido Web:%0A%0A`;
    cart.forEach(i => { msg += `▪️ ${i.qty}x ${i.name} - $${i.price * i.qty}%0A`; });
    msg += `%0A💰 *TOTAL: $${totalCart}*`;
    msg += `%0A💳 *Pago:* ${method}`;
    window.open(`https://wa.me/5491160021640?text=${msg}`, '_blank');
  };

  // --- VISTA CARRITO ---
  if (view === 'cart') {
    return (
      <div className="full-page">
        <div className="page-header">
          <button onClick={() => setView('home')} className="back-btn"><FaArrowLeft/> Volver</button>
          <span>Tu Pedido</span>
        </div>
        <div className="cart-content">
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div><strong>{item.name}</strong><br/><span className="gold-text">${item.price}</span></div>
              <div className="qty-controls">
                <button onClick={() => changeQty(item.id, -1)}>-</button>
                <span>{item.qty}</span>
                <button onClick={() => changeQty(item.id, 1)}>+</button>
              </div>
            </div>
          ))}
          {cart.length > 0 ? (
            <div className="cart-summary">
              <div className="total-row"><span>Total:</span><h2>${totalCart}</h2></div>
              <button onClick={() => checkout('Efectivo')} className="btn-main"><FaWhatsapp/> PEDIR (EFECTIVO)</button>
              <button onClick={() => checkout('Transferencia')} className="btn-sec"><FaWhatsapp/> PEDIR (TRANSFERENCIA)</button>
            </div>
          ) : <p className="empty-msg">Tu carrito está vacío 🛒</p>}
        </div>
      </div>
    );
  }

  // --- VISTA PRINCIPAL (HOME) ---
  return (
    <div className="app-container">
      {/* HEADER CON LOGO */}
      <header>
        <div className="promo">🚀 ENVÍOS GRATIS > $200.000</div>
        <div className="header-inner">
          <div className="brand">
            {/* AQUÍ ESTÁ TU LOGO */}
            <img src="https://i.postimg.cc/8z6TXRd5/Gemini-Generated-Image-4bwbk24bwbk24bwb.png" alt="Ángel Barber Logo" className="logo-img" />
            <h1>ÁNGEL BARBER</h1>
          </div>
          <div className="cart-icon" onClick={() => setView('cart')}>
            <FaShoppingCart />
            {totalItems > 0 && <span className="badge">{totalItems}</span>}
          </div>
        </div>
        <div className="search-bar">
          <FaSearch className="search-icon"/>
          <input type="text" placeholder="Buscar producto..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </header>

      {/* FILTRO CATEGORÍAS */}
      <div className="category-scroll">
        {['Todos', ...new Set(inventory.map(p => p.cat))].map(cat => (
          <button key={cat} className={`cat-btn ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>{cat}</button>
        ))}
      </div>

      {/* GRILLA PRODUCTOS */}
      <div className="product-grid">
        {loading ? <p style={{textAlign:'center', width:'200%'}}>Cargando barbería...</p> : filteredInventory.map(p => (
          <div key={p.id} className="card" onClick={() => setSelectedProduct(p)}>
            <div className="img-container">
               <img src={p.image} alt={p.name} />
               {p.stock < 3 && p.stock > 0 && <span className="low-stock">¡Últimos!</span>}
            </div>
            <div className="card-info">
              <h3>{p.name}</h3>
              <p className="price">${p.price}</p>
              <button className="btn-add" disabled={p.stock <= 0} onClick={(e) => addToCart(p, e)}>
                {p.stock > 0 ? 'AGREGAR' : 'AGOTADO'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL DETALLE (POP-UP) */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setSelectedProduct(null)}><FaTimes/></button>
            <img src={selectedProduct.image} alt={selectedProduct.name} className="modal-img"/>
            <div className="modal-details">
              <h2>{selectedProduct.name}</h2>
              <span className="modal-cat">{selectedProduct.cat}</span>
              <p className="modal-desc">{selectedProduct.desc}</p>
              <div className="modal-footer">
                <h3 className="modal-price">${selectedProduct.price}</h3>
                <button 
                  className="btn-add modal-btn" 
                  disabled={selectedProduct.stock <= 0}
                  onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                >
                  {selectedProduct.stock > 0 ? 'AGREGAR AL CARRITO' : 'SIN STOCK'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER CON REDES SOCIALES */}
      <footer>
        <div className="social-section">
            <h3>SÍGUENOS</h3>
            <div className="social-icons">
                <a href="https://www.instagram.com/angelbabrber?igsh=MzMyNXJqdmUxcmRk" target="_blank" rel="noopener noreferrer" className="social-btn insta">
                    <FaInstagram />
                </a>
                <a href="https://www.tiktok.com/@angel.barber269?_r=1&_t=ZS-93SpjJAVloq" target="_blank" rel="noopener noreferrer" className="social-btn tiktok">
                    <FaTiktok />
                </a>
            </div>
        </div>

        <h3 style={{marginTop: '30px'}}>PREGUNTAS FRECUENTES</h3>
        <div className="faq-section">
          {[
            {q: '¿Cómo realizo un pedido?', a: 'Agrega productos al carrito y presiona "Pedir". Te llevará a WhatsApp para coordinar.'},
            {q: '¿Hacen envíos?', a: 'Sí, hacemos envíos. Gratis superando los $200.000.'},
            {q: '¿Medios de pago?', a: 'Efectivo, Transferencia y Mercado Pago.'}
          ].map((item, idx) => (
            <div key={idx} className={`faq-item ${activeFaq === idx ? 'open' : ''}`} onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}>
              <div className="faq-question">
                {item.q} <FaChevronDown className="faq-icon"/>
              </div>
              <div className="faq-answer">{item.a}</div>
            </div>
          ))}
        </div>
        <p className="copyright">© 2026 Ángel Barber Shop</p>
      </footer>
    </div>
  )
}

export default App