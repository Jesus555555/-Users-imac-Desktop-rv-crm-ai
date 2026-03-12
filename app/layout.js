export const metadata = {
  title: 'RV Asesor IA',
  description: 'CRM con IA para captar clientes desde Safari'
};

import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
