const defaultLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
];

export const PolicyFooter = () => {
  return (
    <footer className="bg-gray-900 p-3">
      <div className="container mx-auto">
        <nav className="flex items-center justify-center gap-1 md:gap-0">
          {defaultLinks.map((link, index) => (
            <div key={link.href} className="flex items-center">
              <a
                href={link.href}
                className="text-gray-100 text-[10px] md:text-[12px] underline decoration-1 underline-offset-4 transition-colors duration-200 px-2 py-1"
              >
                {link.label}
              </a>
              {index < defaultLinks.length - 1 && (
                <span className="text-gray-600 mx-1 md:mx-12">|</span>
              )}
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
};
