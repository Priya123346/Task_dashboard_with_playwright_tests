// Next.js app wrapper and global stylesheet import.
import type { AppProps } from "next/app";
import "../styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  /*
    Renders page components with global styles.
    Inputs: Next.js component and pageProps.
    Outputs: React element tree.
    Important side effects: Applies global CSS to entire app.
  */
  return <Component {...pageProps} />;
}
