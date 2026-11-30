import { useEffect, useState } from "react";
import "./MyLibraryPage.css";
import { useAuth } from "../../modules/auth/context/use-auth";
import { httpClient } from "../../infrastructure/http";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";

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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadPurchases() {
            try {
                setLoading(true);
                setError(null);

                const response = await httpClient.get<Purchase[]>("/purchase");

                setPurchases(response);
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

                                    <button
                                        className="read-btn"
                                        onClick={() => navigate(`/reader/${purchase.id}`)}
                                    >
                                        Ler livro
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