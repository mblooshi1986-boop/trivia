import "./globals.css";

export const metadata = {
  title: "Trivia Quiz",
  description: "10 questions. 15 seconds each. How much do you know?",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
