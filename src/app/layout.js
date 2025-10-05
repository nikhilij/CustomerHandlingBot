import "./globals.css";

export const metadata = {
   title: "Customer Support Chatbot",
   description: "AI-powered customer support chatbot with ticket management",
};

export default function RootLayout({ children }) {
   return (
      <html lang="en">
         <body>{children}</body>
      </html>
   );
}
