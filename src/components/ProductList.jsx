function ProductList({ productos, onAgregar, disabled }) {
  return (
    <div className="card menu-card">
      <div className="section-title">
        <span>2</span>
        <h2>Hacer pedido</h2>
      </div>

      {disabled && (
        <p className="notice">Completa primero la ubicacion del comensal.</p>
      )}

      {productos.map((p) => (
        <div key={p.nombre} className="producto">
          <div>
            <strong>{p.nombre}</strong>
            <span>S/{p.precio}</span>
          </div>

          <button className="icon-button" disabled={disabled} onClick={() => onAgregar(p)}>
            +
          </button>
        </div>
      ))}
    </div>
  );
}

export default ProductList;
