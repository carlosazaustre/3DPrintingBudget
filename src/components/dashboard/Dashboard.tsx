export default function Dashboard() {
  return (
    <div className="section-container">
      <h2>📊 Dashboard</h2>
      <p>Vista general de tus estadísticas de impresión 3D</p>
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        marginTop: '1rem',
        textAlign: 'center'
      }}>
        <p style={{ color: '#718096' }}>
          Aquí verás tus estadísticas principales, costes, ingresos y beneficios.
        </p>
      </div>
    </div>
  );
}
