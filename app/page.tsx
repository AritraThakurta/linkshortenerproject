
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-background font-sans min-h-screen text-foreground">
      <main className="flex flex-1 w-full max-w-4xl flex-col items-start justify-between py-32 px-16">
        <div className="w-full" />
        
        <div className="flex flex-col items-start gap-8 text-left">
          <div className="text-center mx-auto">
            <h2 className="text-5xl font-bold text-foreground mb-8">
              Link Shortener
            </h2>
            <p className="text-muted-foreground text-lg mb-12 max-w-lg mx-auto">
              Shorten long URLs and track clicks with our simple, fast, and reliable link shortener.
            </p>
          </div>

          <div className="flex gap-4 mx-auto">
            <Button size="lg" className="w-40 gap-2">
              <span className="text-lg">▲</span>
              Deploy Now
            </Button>
            <Button variant="outline" size="lg" className="w-40">
              Documentation
            </Button>
          </div>
        </div>

        <div className="w-full" />
      </main>
    </div>
  );
}
