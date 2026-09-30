import { Linkedin } from "lucide-react";

// Custom Behance icon since lucide-react doesn't have one
function BehanceIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M22 7h-7V5h7v2zm1.726 9c-.44 1.587-2.115 3.4-5.018 3.4-3.005 0-5.422-2.048-5.422-5.713 0-3.173 2.246-5.687 5.348-5.687 3.005 0 4.672 2.353 4.864 4.633.026.31.026.62.026.93H15.05c.067 2.147 1.48 3.4 3.348 3.4 1.6 0 2.5-.72 2.9-1.763h2.428zM15.095 11.8h6.402c-.052-1.3-.91-2.706-2.886-2.706-1.81 0-2.886 1.18-3.516 2.706zM7.687 12.573c1.168-.516 1.79-1.316 1.79-2.626 0-2.51-1.832-3.147-3.846-3.147H0v13.04h6.04c2.206 0 4.18-1.063 4.18-3.5 0-1.516-.72-2.626-2.533-3.767zM2.71 9.6h2.85c1.146 0 2.03.453 2.03 1.526 0 1.13-.83 1.574-2.027 1.574H2.71V9.6zm3.28 9.687H2.71v-3.953h3.36c1.386 0 2.35.583 2.35 1.987 0 1.4-.95 1.966-2.42 1.966z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-charcoal/5 bg-ivory-light py-6 px-4">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-3">
        <p className="text-sm text-charcoal-muted font-body text-center">
          Designed and Developed by Talmeez Karkhi
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://www.linkedin.com/in/talmeez-karkhi"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Talmeez Karkhi on LinkedIn"
            className="text-charcoal-muted hover:text-purple transition-colors rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
          >
            <Linkedin className="w-5 h-5" />
          </a>
          <a
            href="https://www.behance.net/talmeezkarkhi"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Talmeez Karkhi on Behance"
            className="text-charcoal-muted hover:text-purple transition-colors rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
          >
            <BehanceIcon className="w-5 h-5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
