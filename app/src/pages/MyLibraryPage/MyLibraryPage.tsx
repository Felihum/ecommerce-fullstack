import { useEffect, useState } from "react";
import "./MyLibraryPage.css";
import { useAuth } from "../../modules/auth/context/use-auth";
import { httpClient } from "../../infrastructure/http";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import { listReadingProgress } from "../../api/readingProgressService";

interface Purchase {
    id: string;
    product: {
        id: string;
        title: string;
        description: string;
        contentUrl: string;
        imageUrl: string;
    };
}

function MyLibraryPage() {
    const { user } = useAuth();
    
    const navigate = useNavigate();

    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [progressByProduct, setProgressByProduct] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadPurchases() {
            try {
                setLoading(true);
                setError(null);

                const response = await httpClient.get<Purchase[]>("/purchase");

                setPurchases(response);

                // o progresso é um extra: se falhar, a biblioteca continua funcionando
                try {
                    const progress = await listReadingProgress();

                    setProgressByProduct(
                        Object.fromEntries(
                            progress.map((item) => [item.productId, item.percentage])
                        )
                    );
                } catch (err) {
                    console.error("Error loading reading progress:", err);
                }
            } catch (err) {
                console.error("Error loading purchases:", err);
                setError("Não foi possível carregar sua biblioteca.");
            } finally {
                setLoading(false);
            }
        }

        if (user) {
            loadPurchases();
        } else {
            setLoading(false);
        }
    }, [user]);

    if (loading) {
        return (
            <main className="my-library">
                <p>Carregando sua biblioteca...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="my-library">
                <p>{error}</p>
            </main>
        );
    }

    return (
        <main className="my-library">
            <Navbar />
            <div className="content-section">
                <header className="my-library__header">
                    <h1>Minha biblioteca</h1>
                    <p>Seus livros adquiridos estão disponíveis aqui.</p>
                </header>

                {purchases.length === 0 ? (
                    <div className="my-library__empty">
                        <h2>Sua biblioteca está vazia</h2>
                        <p>Quando você adquirir um livro, ele aparecerá aqui.</p>
                    </div>
                ) : (
                    <div className="my-library__grid">
                        {purchases.map((purchase) => (
                            <article
                                key={purchase.id}
                                className="my-library__book"
                            >
                                <img
                                    src={purchase.product.imageUrl}
                                    alt={purchase.product.title}
                                />

                                <div className="my-library__book-info">
                                    <h2>{purchase.product.title}</h2>
                                    <p>{purchase.product.description}</p>

                                    {(progressByProduct[purchase.product.id] ?? 0) > 0 && (
                                        <div
                                            className="reading-progress"
                                            aria-label={`${Math.round(progressByProduct[purchase.product.id])}% lido`}
                                        >
                                            <div className="reading-progress__bar">
                                                <div
                                                    className="reading-progress__fill"
                                                    style={{ width: `${progressByProduct[purchase.product.id]}%` }}
                                                />
                                            </div>
                                            <span>{Math.round(progressByProduct[purchase.product.id])}% lido</span>
                                        </div>
                                    )}

                                    <button
                                        className="read-btn"
                                        onClick={() => navigate(`/reader/${purchase.id}`)}
                                    >
                                        {(progressByProduct[purchase.product.id] ?? 0) > 0
                                            ? "Continuar lendo"
                                            : "Ler livro"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

export default MyLibraryPage;