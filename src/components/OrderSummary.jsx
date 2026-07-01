function OrderSummary({ pedido, total, onEliminar, onVaciar }) {
  const productos = Object.keys(pedido);

  return (
    <div className="card resumen-card">
      <h2>Resumen del pedido</h2>

      {productos.length === 0 ? (
        <p className="empty-state">No hay pedidos</p>
      ) : (
        <ul className="order-list">
          {productos.map((nombre) => (
            <li key={nombre}>
              <div>
                <strong>{nombre}</strong>
                <span>
                  x{pedido[nombre].cantidad} - S/
                  {pedido[nombre].cantidad * pedido[nombre].precio}
                </span>
              </div>
              <button className="remove-button" onClick={() => onEliminar(nombre)}>
                -
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3>Total: S/{total}</h3>

      <button disabled={productos.length === 0} onClick={onVaciar}>
        Vaciar
      </button>
    </div>
  );
}

export default OrderSummary;
