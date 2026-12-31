import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

function Hero() {
  return (
    <section
      id="home"
      className="flex min-h-[600px] items-center justify-center px-6 py-24 text-center md:py-32"
    >
      <div className="mx-auto max-w-4xl">
        <h1 className="text-5xl tracking-tight text-ink sm:text-7xl md:text-8xl">
          Lost something?
          <span className="block">Find it here.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted md:text-2xl">
          Report lost belongings, discover found items and get back what
          matters.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/report" className="btn btn-primary w-full px-7 py-3 sm:w-auto">
            Report an item
          </Link>

          <Link to="/explore" className="btn btn-secondary w-full px-7 py-3 sm:w-auto">
            Explore items
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Hero;