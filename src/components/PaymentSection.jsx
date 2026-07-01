function PaymentSection({
  total,
  metodoPago,
  onMetodoPagoChange,
  onFinalizar,
  disabled,
  mensaje,
}) {
  return (
    <section className="card pago-card">
      <div className="section-title">
        <span>3</span>
        <h2>Pagar y proceder</h2>
      </div>

      <label>
        Metodo de pago
        <select
          value={metodoPago}
          onChange={(event) => onMetodoPagoChange(event.target.value)}
        >
          <option value="efectivo">Efectivo</option>
          <option value="tarjeta">Tarjeta</option>
          <option value="yape">Yape</option>
          <option value="plin">Plin</option>
        </select>
      </label>

      <div className="payment-total">
        <span>Total a pagar</span>
        <strong>S/{total}</strong>
      </div>

      <button disabled={disabled} onClick={onFinalizar}>
        Pagar y proceder
      </button>

      {mensaje && <p className="message">{mensaje}</p>}
    </section>
  );
}

export default PaymentSection;
