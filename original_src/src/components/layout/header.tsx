import { Shield } from "lucide-react";

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 bg-background/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-primary-foreground" style={{ backgroundColor: 'hsl(var(--primary))', padding: '4px', borderRadius: 'var(--radius)'}} />
          <h1 className="text-2xl font-headline font-bold text-foreground">
            SpamGuard FL
          </h1>
        </div>
      </div>
    </header>
  );
}
