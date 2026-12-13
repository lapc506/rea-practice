import React from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";

export default function Home() {
  return (
    <Layout title="CCCBR API reconstruida" description="Documentación de la API detectada en la app Flutter y la web de CCCBR">
      <header style={{ padding: "3rem 1rem", textAlign: "center" }}>
        <h1>CCCBR Marketplace — API reconstruida</h1>
        <p>Ingeniería inversa documentada: endpoints detectados en la APK Flutter, la web Nuxt y sondas públicas (2026-12-13).</p>
        <Link className="button button--primary button--lg" to="/docs/intro">
          Empezar →
        </Link>
      </header>
    </Layout>
  );
}
