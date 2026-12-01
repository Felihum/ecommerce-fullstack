
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ePub from "epubjs";
import type { Book, Rendition } from "epubjs";

import "./ReaderPage.css";
import { httpClient } from "../../infrastructure/http";
import {
    getReadingProgress,
    saveReadingProgress,
} from "../../api/readingProgressService";

const SAVE_DEBOUNCE_MS = 1500;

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

interface ReadingLocation {
    start: {
        cfi: string;
        displayed: {
            page: number;
            total: number;
        };
        percentage: number;
    };
}

function ReaderPage() {
    const { purchaseId } = useParams<{ purchaseId: string }>();
    const navigate = useNavigate();

    const viewerRef = useRef<HTMLDivElement>(null);
    const bookRef = useRef<Book | null>(null);
    const renditionRef = useRef<Rendition | null>(null);

    const [title, setTitle] = useState("");
    const [contentUrl, setContentUrl] = useState<string | null>(null);
    const [productId, setProductId] = useState<string | null>(null);

    // progresso de leitura
    const lastCfiRef = useRef<string | null>(null);
    const pendingSaveRef = useRef<{ location: string; percentage: number } | null>(null);
    const saveTimerRef = useRef<number | undefined>(undefined);
    const canSaveRef = useRef(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [fontSize, setFontSize] = useState(100);
    const [progress, setProgress] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const [chapters, setChapters] = useState<
        { label: string; href: string }[]
    >([]);

    const [showContents, setShowContents] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function loadPurchase() {
            try {
                setLoading(true);
                setError("");

                const purchases = await httpClient.get<Purchase[]>("/purchase");

                const purchase = purchases.find(
                    (item: Purchase) => item.id === purchaseId
                );

                if (!purchase) {
                    throw new Error("Compra não encontrada.");
                }

                if (!purchase.product.contentUrl) {
                    throw new Error("Arquivo EPUB não encontrado.");
                }

                if (cancelled) return;

                setTitle(purchase.product.title);
                setProductId(purchase.product.id);
                setContentUrl(purchase.product.contentUrl);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Não foi possível carregar a compra."
                    );
                    setLoading(false);
                }
            }
        }

        if (purchaseId) {
            void loadPurchase();
        } else {
            setError("Identificador da compra inválido.");
            setLoading(false);
        }

        return () => {
            cancelled = true;
        };
    }, [purchaseId]);

    const flushProgress = useCallback(async () => {
        window.clearTimeout(saveTimerRef.current);

        const pending = pendingSaveRef.current;

        if (!pending || !productId || !canSaveRef.current) return;

        pendingSaveRef.current = null;

        try {
            await saveReadingProgress(productId, pending);
        } catch (err) {
            console.error("Não foi possível salvar o progresso:", err);
        }
    }, [productId]);

    const scheduleSave = useCallback(
        (location: string, percentage: number) => {
            pendingSaveRef.current = { location, percentage };

            window.clearTimeout(saveTimerRef.current);
            saveTimerRef.current = window.setTimeout(() => {
                void flushProgress();
            }, SAVE_DEBOUNCE_MS);
        },
        [flushProgress]
    );

    // salva ao esconder a aba / trocar de app
    useEffect(() => {
        function handleVisibility() {
            if (document.visibilityState === "hidden") {
                void flushProgress();
            }
        }

        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [flushProgress]);

    useEffect(() => {
        if (!contentUrl || !productId || !viewerRef.current) return;

        let cancelled = false;

        async function initializeReader() {
            try {
                const response = await fetch(contentUrl!);

                if (!response.ok) {
                    throw new Error(
                        `Erro ao baixar EPUB: HTTP ${response.status}`
                    );
                }

                const arrayBuffer = await response.arrayBuffer();

                console.log("EPUB size:", arrayBuffer.byteLength);
                console.log("EPUB signature:", new Uint8Array(arrayBuffer).slice(0, 4));

                // posição salva anteriormente (se houver)
                let savedLocation: string | null = null;

                try {
                    const saved = await getReadingProgress(productId!);
                    savedLocation = saved.location;
                } catch (err) {
                    console.error("Não foi possível buscar o progresso:", err);
                }

                if (cancelled) return;

                const book = ePub(arrayBuffer);
                bookRef.current = book;

                const rendition = book.renderTo(viewerRef.current!, {
                    width: "100%",
                    height: "100%",
                    spread: "none",
                    flow: "paginated",
                });

                renditionRef.current = rendition;

                rendition.themes.default({
                    body: {
                        "font-family": "Georgia, serif",
                        "line-height": "1.8",
                        color: "#292929",
                        padding: "0 12px",
                    },
                    p: {
                        "line-height": "1.8",
                    },
                });

                rendition.on(
                    "relocated",
                    (location: ReadingLocation) => {
                        if (cancelled) return;

                        const cfi = location.start.cfi;
                        lastCfiRef.current = cfi;

                        // o epub.js só calcula a porcentagem depois de gerar as "locations"
                        const locationsReady = book.locations.length() > 0;
                        const fraction = locationsReady
                            ? book.locations.percentageFromCfi(cfi)
                            : location.start.percentage;
                        const percentage = Math.round(fraction * 1000) / 10;

                        setProgress(Math.round(percentage));

                        setCurrentPage(location.start.displayed.page);
                        setTotalPages(location.start.displayed.total);

                        if (canSaveRef.current && locationsReady) {
                            scheduleSave(cfi, percentage);
                        }
                    }
                );

                // retoma de onde parou; se o CFI não for mais válido, abre do início
                try {
                    await rendition.display(savedLocation ?? undefined);
                } catch {
                    await rendition.display();
                }

                const navigation = await book.loaded.navigation;

                if (cancelled) return;

                setChapters(
                    navigation.toc.map((chapter) => ({
                        label: chapter.label.trim(),
                        href: chapter.href,
                    }))
                );

                setLoading(false);

                // gera as locations em segundo plano; só então começa a salvar
                void book.locations.generate(1600).then(() => {
                    if (cancelled) return;

                    canSaveRef.current = true;

                    const cfi = lastCfiRef.current;

                    if (cfi && cfi !== savedLocation) {
                        scheduleSave(
                            cfi,
                            Math.round(book.locations.percentageFromCfi(cfi) * 1000) / 10
                        );
                    }
                });
            } catch (err) {
                console.error("EPUB initialization error:", err);

                if (!cancelled) {
                    setError("Não foi possível abrir o arquivo EPUB.");
                    setLoading(false);
                }
            }
        }

        void initializeReader();

        return () => {
            cancelled = true;

            void flushProgress();
            canSaveRef.current = false;

            renditionRef.current?.destroy();
            bookRef.current?.destroy();

            renditionRef.current = null;
            bookRef.current = null;
        };
    }, [contentUrl, productId, flushProgress, scheduleSave]);

    const nextPage = useCallback(() => {
        void renditionRef.current?.next();
    }, []);

    const previousPage = useCallback(() => {
        void renditionRef.current?.prev();
    }, []);

    const changeFontSize = useCallback((increment: number) => {
        setFontSize((current) => {
            const next = Math.min(160, Math.max(70, current + increment));

            renditionRef.current?.themes.fontSize(`${next}%`);

            return next;
        });
    }, []);

    const goToChapter = useCallback((href: string) => {
        void renditionRef.current?.display(href);
        setShowContents(false);
    }, []);

    const handleReaderClick = useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
            const rect = event.currentTarget.getBoundingClientRect();

            const clickPosition = event.clientX - rect.left;
            const middle = rect.width / 2;

            if (clickPosition >= middle) {
                nextPage();
            } else {
                previousPage();
            }
        },
        [nextPage, previousPage]
    );

    // 3. Navegação pelo teclado
    useEffect(() => {
        function handleKeyboard(event: KeyboardEvent) {
            if (event.key === "ArrowRight") nextPage();
            if (event.key === "ArrowLeft") previousPage();
        }

        window.addEventListener("keydown", handleKeyboard);

        return () => {
            window.removeEventListener("keydown", handleKeyboard);
        };
    }, [nextPage, previousPage]);

    return (
        <main className="reader-page">
            <header className="reader-header">
                <button
                    className="reader-back"
                    onClick={() => navigate("/library")}
                >
                    ← Minha biblioteca
                </button>

                <h1 className="reader-book-title">{title || "Leitor EPUB"}</h1>

                <div className="reader-font-controls">
                    <button
                        onClick={() => changeFontSize(-10)}
                        disabled={fontSize <= 70}
                    >
                        A-
                    </button>

                    <span>{fontSize}%</span>

                    <button
                        onClick={() => changeFontSize(10)}
                        disabled={fontSize >= 160}
                    >
                        A+
                    </button>
                </div>
            </header>

            <section className="reader-content">
                <button
                    className="reader-outline-toggle"
                    onClick={() => setShowContents((current) => !current)}
                >
                    ☰ Sumário
                </button>

                {showContents && (
                    <aside className="reader-outline">
                        <div className="reader-outline-header">
                            <h2>Sumário</h2>
                            <button onClick={() => setShowContents(false)}>
                                ×
                            </button>
                        </div>

                        <nav>
                            {chapters.map((chapter, index) => (
                                <button
                                    key={`${chapter.href}-${index}`}
                                    onClick={() => goToChapter(chapter.href)}
                                >
                                    {chapter.label}
                                </button>
                            ))}
                        </nav>
                    </aside>
                )}

                <div className="reader-viewer-wrapper">

                    {!loading && !error && (
                        <button
                            className="reader-navigation reader-previous"
                            onClick={previousPage}
                        >
                            ‹
                        </button>
                    )}

                    <div
                        className="reader-click-overlay"
                        onClick={handleReaderClick}
                    />

                    <div
                        className="reader-viewer"
                        ref={viewerRef}
                    />

                    {!loading && !error && (
                        <button
                            className="reader-navigation reader-next"
                            onClick={nextPage}
                        >
                            ›
                        </button>
                    )}

                    {loading && (
                        <div className="reader-overlay">
                            <div className="reader-spinner" />
                            <p>Preparando seu livro...</p>
                        </div>
                    )}

                    {error && (
                        <div className="reader-overlay">
                            <h2>Não foi possível abrir o livro</h2>
                            <p>{error}</p>

                            <button
                                onClick={() => navigate("/library")}
                            >
                                Voltar para biblioteca
                            </button>
                        </div>
                    )}
                </div>
            </section>

            <footer className="reader-footer">
                <span>
                    Página {currentPage} de {totalPages || "—"}
                    {progress > 0 && ` · ${progress}% lido`}
                </span>
            </footer>
        </main>
    );
}

export default ReaderPage;
