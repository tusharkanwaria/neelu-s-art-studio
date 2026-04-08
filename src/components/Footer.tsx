const Footer = () => (
  <footer className="py-10 bg-secondary/50 border-t border-border">
    <div className="container mx-auto px-4 text-center space-y-3">
      <p className="font-display text-lg font-semibold text-foreground">Neelu Kanwaria</p>
      <p className="font-body text-sm text-muted-foreground">
        © {new Date().getFullYear()} All rights reserved. Every artwork is an original creation.
      </p>
    </div>
  </footer>
);

export default Footer;
