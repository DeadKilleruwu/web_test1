import { useEffect, useMemo, useState } from "react";
import "./App.css";
import CustomerLocation from "./components/CustomerLocation";
import OrderSummary from "./components/OrderSummary";
import PaymentSection from "./components/PaymentSection";
import ProductList from "./components/ProductList";
import {
  getDraftOrder,
  saveConfirmedOrder,
  saveDraftOrder,
} from "./db/ordersDb";

const productos = [
  { nombre: "Arroz Chaufa", precio: 10 },
  { nombre: "Tallarines", precio: 12 },
  { nombre: "Pollo agridulce", precio: 15 },
  { nombre: "Inka Cola", precio: 5 },
  { nombre: "Wantan frito", precio: 8 },
];

const comensalInicial = {
  nombre: "",
  ubicacion: "",
  referencia: "",
};

function App() {
  const [pedido, setPedido] = useState({});
  const [comensal, setComensal] = useState(comensalInicial);
  const [metodoPago, setMetodoPago] = useState("efectivo");
  const [mensaje, setMensaje] = useState("Conectando con Supabase...");
  const [dbLista, setDbLista] = useState(false);
  const [seccionActiva, setSeccionActiva] = useState("inicio");

  const total = useMemo(
    () =>
      Object.values(pedido).reduce(
        (suma, producto) => suma + producto.precio * producto.cantidad,
        0,
      ),
    [pedido],
  );

  useEffect(() => {
    getDraftOrder()
      .then((draft) => {
        if (draft) {
          setPedido(draft.pedido ?? {});
          setComensal(draft.comensal ?? comensalInicial);
          setMetodoPago(draft.metodoPago ?? "efectivo");
        }

        setMensaje("");
        setDbLista(true);
      })
      .catch((error) => {
        setMensaje(`No se pudo conectar con Supabase. ${error.message}`);
        setDbLista(true);
      });
  }, []);

  useEffect(() => {
    if (!dbLista) {
      return;
    }

    saveDraftOrder({ pedido, comensal, metodoPago }).catch((error) => {
      setMensaje(`No se pudo guardar el borrador en Supabase. ${error.message}`);
    });
  }, [pedido, comensal, metodoPago, dbLista]);

  const puedePedir = comensal.nombre.trim() !== "" && comensal.ubicacion.trim() !== "";
  const puedePagar = puedePedir && total > 0;
  const cantidadProductos = Object.values(pedido).reduce(
    (suma, producto) => suma + producto.cantidad,
    0,
  );
  const secciones = [
    {
      id: "inicio",
      titulo: "Inicio",
      detalle: "Vista general",
      estado: "Bienvenida",
    },
    {
      id: "comensal",
      titulo: "Comensal",
      detalle: comensal.ubicacion || "Datos y ubicacion",
      estado: puedePedir ? "Listo" : "Pendiente",
    },
    {
      id: "menu",
      titulo: "Menu",
      detalle: "Elige platos",
      estado: puedePedir ? "Disponible" : "Bloqueado",
    },
    {
      id: "pedido",
      titulo: "Pedido",
      detalle: `${cantidadProductos} producto${cantidadProductos === 1 ? "" : "s"}`,
      estado: total > 0 ? `S/${total}` : "Vacio",
    },
    {
      id: "pago",
      titulo: "Pago",
      detalle: "Confirmar orden",
      estado: puedePagar ? "Proceder" : "Pendiente",
    },
  ];

  function agregar(producto) {
    if (!puedePedir) {
      setMensaje("Primero registra el nombre y la ubicacion del comensal.");
      return;
    }

    setMensaje("");

    setPedido((prev) => {
      const nuevo = { ...prev };

      if (nuevo[producto.nombre]) {
        nuevo[producto.nombre] = {
          ...nuevo[producto.nombre],
          cantidad: nuevo[producto.nombre].cantidad + 1,
        };
      } else {
        nuevo[producto.nombre] = {
          precio: producto.precio,
          cantidad: 1,
        };
      }

      return nuevo;
    });
  }

  function eliminar(nombre) {
    setMensaje("");

    setPedido((prev) => {
      const nuevo = { ...prev };
      delete nuevo[nombre];
      return nuevo;
    });
  }

  function vaciar() {
    setPedido({});
    setMensaje("");
  }

  async function finalizarPedido() {
    if (!puedePagar) {
      setMensaje("Completa la ubicacion y agrega productos antes de pagar.");
      return;
    }

    try {
      const idPedido = await saveConfirmedOrder({
        comensal,
        pedido,
        metodoPago,
        total,
      });

      setPedido({});
      setMensaje(
        `Pedido #${idPedido} guardado en la base de datos para ${comensal.nombre}.`,
      );
      setSeccionActiva("inicio");
    } catch (error) {
      setMensaje(
        `No se pudo guardar el pedido confirmado en Supabase. ${error.message}`,
      );
    }
  }

  function renderSeccionActiva() {
    if (seccionActiva === "comensal") {
      return <CustomerLocation comensal={comensal} onChange={setComensal} />;
    }

    if (seccionActiva === "menu") {
      return (
        <ProductList
          productos={productos}
          onAgregar={agregar}
          disabled={!puedePedir}
        />
      );
    }

    if (seccionActiva === "pedido") {
      return (
        <OrderSummary
          pedido={pedido}
          total={total}
          onEliminar={eliminar}
          onVaciar={vaciar}
        />
      );
    }

    if (seccionActiva === "pago") {
      return (
        <PaymentSection
          total={total}
          metodoPago={metodoPago}
          onMetodoPagoChange={setMetodoPago}
          onFinalizar={finalizarPedido}
          disabled={!puedePagar}
          mensaje={mensaje}
        />
      );
    }

    return (
      <section className="welcome-panel">
        <div>
          <p className="eyebrow">Pedido rapido</p>
          <h2>Hola, elige por donde quieres empezar.</h2>
          <p>
            Registra al comensal, arma el pedido y confirma el pago desde
            secciones simples y clickeables.
          </p>
        </div>

        <div className="welcome-actions">
          <button onClick={() => setSeccionActiva("comensal")}>
            Registrar comensal
          </button>
          <button className="ghost-button" onClick={() => setSeccionActiva("menu")}>
            Ver menu
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p>Restaurante Angel</p>
          <h1>Sistema de pedidos</h1>
        </div>
        <button onClick={() => setSeccionActiva("menu")}>Pedir ahora</button>
      </header>

      <nav className="section-grid" aria-label="Secciones del pedido">
        {secciones.map((seccion) => (
          <button
            className={`section-card ${
              seccionActiva === seccion.id ? "active" : ""
            }`}
            key={seccion.id}
            onClick={() => setSeccionActiva(seccion.id)}
          >
            <span>{seccion.titulo}</span>
            <strong>{seccion.detalle}</strong>
            <small>{seccion.estado}</small>
          </button>
        ))}
      </nav>

      <main className="portal-layout">
        <div className="active-section">{renderSeccionActiva()}</div>

        <aside className="side-panel">
          <h2>Tu pedido</h2>
          <div className="mini-stat">
            <span>Comensal</span>
            <strong>{comensal.nombre || "Sin registrar"}</strong>
          </div>
          <div className="mini-stat">
            <span>Ubicacion</span>
            <strong>{comensal.ubicacion || "Pendiente"}</strong>
          </div>
          <div className="mini-stat">
            <span>Productos</span>
            <strong>{cantidadProductos}</strong>
          </div>
          <div className="mini-total">
            <span>Total</span>
            <strong>S/{total}</strong>
          </div>
          <button disabled={!puedePagar} onClick={() => setSeccionActiva("pago")}>
            Ir a pagar
          </button>
          {mensaje && <p className="message compact-message">{mensaje}</p>}
        </aside>
      </main>
    </div>
  );
}

export default App;
