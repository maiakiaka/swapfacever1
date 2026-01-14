import MainInterface from "@/components/MainInterface";

export default function Home() {
    return (
        <main className="min-h-screen p-4 md:p-8 bg-[url('/bg-noise.png')]">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-black)] via-[var(--color-dark)] to-[var(--color-black)] pointer-events-none -z-10"></div>
            <MainInterface />
        </main>
    );
}
