const Footer = ({ bottomSpace = false }: { bottomSpace?: boolean }) => (
  <footer className={`border-t border-border pt-10 ${bottomSpace ? "pb-28 lg:pb-10" : "pb-24 md:pb-10"}`}>
    <div className="container flex flex-col md:flex-row md:items-baseline md:justify-between gap-3">
      <p className="font-display text-xl">Neelu Kanwaria</p>
      <p className="font-body text-sm text-muted-foreground">
        All images © {new Date().getFullYear()} Neelu Kanwaria. Please ask before reproducing any work.
      </p>
    </div>
  </footer>
);

export default Footer;
