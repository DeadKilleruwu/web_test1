function CustomerLocation({ comensal, onChange }) {
  function actualizarCampo(campo, valor) {
    onChange({
      ...comensal,
      [campo]: valor,
    });
  }

  return (
    <section className="card location-card">
      <div className="section-title">
        <span>1</span>
        <h2>Ubicacion del comensal</h2>
      </div>

      <label>
        Nombre del comensal
        <input
          value={comensal.nombre}
          onChange={(event) => actualizarCampo("nombre", event.target.value)}
          placeholder="Ej: Angel"
        />
      </label>

      <label>
        Mesa o ubicacion
        <input
          value={comensal.ubicacion}
          onChange={(event) => actualizarCampo("ubicacion", event.target.value)}
          placeholder="Ej: Mesa 4, terraza"
        />
      </label>

      <label>
        Referencia
        <textarea
          value={comensal.referencia}
          onChange={(event) => actualizarCampo("referencia", event.target.value)}
          placeholder="Ej: Cerca de la ventana"
        />
      </label>
    </section>
  );
}

export default CustomerLocation;
