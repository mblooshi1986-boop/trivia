import "./globals.css";

export const metadata = {
  title: "Film Trivia",
  description: "5 questions from Entertainment: Film. How much do you know?",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
