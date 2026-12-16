import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="container flex min-h-screen flex-col items-center justify-center text-center">
    <p className="font-body text-sm uppercase tracking-widest text-muted-foreground">404</p>
    <h1 className="font-hero mt-4 text-4xl md:text-5xl">This page doesn't exist.</h1>
    <Link to="/" className="btn-line mt-10">
      Back to the works
    </Link>
  </main>
);

export default NotFound;
