export const metadata = {
  title: "Simulador Patrion Asset",
  description: "Entrada + saídas principais fiéis ao Excel do Bruno",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
