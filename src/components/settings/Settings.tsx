export default function Settings() {
  return (
    <div className="section-container">
      <h2>⚙️ Configuración</h2>
      <p>Ajusta la configuración de la aplicación</p>
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        marginTop: '1rem',
        textAlign: 'center'
      }}>
        <p style={{ color: '#718096' }}>
          Configura tarifa eléctrica, consumo de impresora, márgenes y tarifas de envío.
        </p>
      </div>
    </div>
  );
}
