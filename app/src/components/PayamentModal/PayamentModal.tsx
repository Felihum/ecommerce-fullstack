import React, { useEffect, useState } from 'react';
import { apiUrl } from '../../api/api';
import BookCover, { type BookDetails } from '../BookCover/BookCover';
import './PayamentModal.css';
import QRCode from 'qrcode';
import { formatPrice } from '../../utils/format-price.util';
import { useNavigate } from 'react-router-dom';

type PixPayment = {
  paymentId: string;
  copyPaste: string;
  qrCode: string;
  expiresAt: string;
};

type PayamentModalProps = {
  isOpen: boolean;
  book: BookDetails;
  onClose: () => void;
  onPay: () => void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPixPayment(value: unknown): value is PixPayment {
  if (!isRecord(value)) return false;

  return (
    typeof value.copyPaste === 'string' &&
    typeof value.qrCode === 'string' &&
    typeof value.expiresAt === 'string' &&
    Number.isFinite(Date.parse(value.expiresAt))
  );
}

function PayamentModal({ isOpen, book, onClose, onPay }: PayamentModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [pixPayment, setPixPayment] = useState<PixPayment | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null);
  const navigate = useNavigate();
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!pixPayment) {
      setQrCodeImage(null);
      return;
    }

    let cancelled = false;

    async function generateQRCode() {
      try {
        const image = await QRCode.toDataURL(pixPayment!.copyPaste, {
          width: 250,
          margin: 2,
          errorCorrectionLevel: 'M',
        });

        if (!cancelled) {
          setQrCodeImage(image);
        }
      } catch {
        if (!cancelled) {
          setFeedback('Não foi possível gerar o QR Code.');
        }
      }
    }

    generateQRCode();

    return () => {
      cancelled = true;
    };
  }, [pixPayment]);

  useEffect(() => {
    if (!pixPayment || !qrCodeImage) return;

    const timeout = setTimeout(() => {
      handleConfirmPayment();
    }, 3000);

    return () => clearTimeout(timeout);
  }, [pixPayment, qrCodeImage]);

  if (!isOpen) return null;

  const discount = book.discount ?? 0;
  const finalPrice = book.price - (book.price * discount / 100);


  async function handleCopyPixCode() {
    try {
      await navigator.clipboard.writeText(pixPayment!.copyPaste);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback('Não foi possível copiar o código Pix.');
    }
  }

  async function handleConfirmPayment() {
    if (!pixPayment) return;

    const now = new Date().toISOString().slice(0, 19);

    const payload = {
      id: pixPayment.paymentId,
      type: 'payment.confirmed',
      created_at: now,
      data: {
        payment: {
          id: pixPayment.paymentId,
          external_reference: pixPayment.paymentId,
          status: 'confirmed',
          amount: {
            value: finalPrice,
            currency: 'BRL',
          },
          method: 'pix',
          paid_at: now,
          pix: {
            end_to_end_id: `end_to_end_id_${Date.now()}`,
          },
        },
      },
    };

    try {
      const response = await fetch(apiUrl('/webhook/payment'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Webhook respondeu com status ${response.status}.`);
      }

      setIsPaymentConfirmed(true);
    } catch (error) {
      console.error('Erro ao confirmar pagamento:', error);
      setFeedback('Não foi possível confirmar o pagamento de teste.');
    }
  }

  async function handlePay() {
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
      setFeedback('Entre na sua conta antes de iniciar o pagamento.');
      return;
    }

    setIsSubmitting(true);
    setFeedback('');

    try {
      const response = await fetch(apiUrl('/order'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ bookId: book.id }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          isRecord(data) && typeof data.message === 'string'
            ? data.message
            : `A API respondeu com o status ${response.status}.`;
        setFeedback(`Não foi possível iniciar o pagamento. ${message}`);
        return;
      }

      if (!isPixPayment(data)) {
        setFeedback('A API retornou os dados do Pix em um formato inválido.');
        return;
      }

      setPixPayment(data);
      onPay();
    } catch (error) {
      const reason = error instanceof Error ? ` ${error.message}` : '';
      setFeedback(
        `Não foi possível conectar à API. Verifique se ela está ativa.${reason}`
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      className="payment-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onClick={onClose}
    >
      <article className="payment-modal-card" onClick={(event) => event.stopPropagation()}>
        <header className="payment-modal-header">
          <h2 id="payment-modal-title">Finalizar compra</h2>
          <button
            type="button"
            className="payment-modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            ✕
          </button>
        </header>

        <div className="payment-modal-content">
          <section className="payment-modal-product" aria-label="Produto">
            <BookCover book={book} />
            <div className="payment-modal-product-info">
              <h3>{book.title}</h3>
            </div>
          </section>

          <section className="payment-modal-summary" aria-label="Resumo do pedido">
            <h3>Resumo do pedido</h3>
            <dl>
              <div>
                <dt>Preço</dt>
                <dd>{formatPrice(book.price)}</dd>
              </div>
              <div>
                <dt>Desconto ({discount}%)</dt>
                <dd>-{formatPrice(book.price - finalPrice)}</dd>
              </div>
              <div className="payment-modal-total">
                <dt>Total</dt>
                <dd>{formatPrice(finalPrice)}</dd>
              </div>
            </dl>
          </section>

          {!pixPayment && (
            <fieldset className="payment-modal-methods">
              <legend>Forma de pagamento</legend>
              <label className="payment-modal-method">
                <input type="radio" name="payment-method" value="pix" defaultChecked />
                <span>
                  <strong>Pix</strong>
                  <small>Pagamento instantâneo</small>
                </span>
              </label>
            </fieldset>
          )}
        </div>

        {feedback && (
          <p className="payment-modal-feedback" role="alert">
            {feedback}
          </p>
        )}

        {pixPayment ? (
          <section className="payment-modal-pix-result" aria-label="Dados do Pix">
            {/* <h3>Escaneie o QR Code para pagar</h3>

            <p className="payment-modal-pix-expiration">
              Válido até{' '}
              {new Intl.DateTimeFormat('pt-BR', {
                dateStyle: 'short',
                timeStyle: 'short',
              }).format(new Date(pixPayment.expiresAt))}
            </p> */}

            <div className="payment-modal-qr-container">
              {isPaymentConfirmed ? (
                <div className="payment-modal-confirmation">
                  <div className="payment-modal-confirmation-icon">
                    <span>✓</span>
                  </div>

                  <h3>Pagamento confirmado!</h3>

                  <button
                    type="button"
                    className="payment-modal-library-button"
                    onClick={() => navigate('/library')}
                  >
                    Ir para minha biblioteca
                  </button>
                </div>
              ) : qrCodeImage ? (
                <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
                  <h3>Escaneie o QR Code para pagar</h3>

                  <p className="payment-modal-pix-expiration">
                    Válido até{' '}
                    {new Intl.DateTimeFormat('pt-BR', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    }).format(new Date(pixPayment.expiresAt))}
                  </p>
                  <img
                    src={qrCodeImage}
                    alt="QR Code para pagamento Pix"
                    className="payment-modal-qr-code"
                  />
                  <div className="payment-modal-copy-section">
                    <label htmlFor="payment-pix-code">
                      Ou copie o código Pix abaixo:
                    </label>

                    <textarea
                      id="payment-pix-code"
                      value={pixPayment.copyPaste}
                      readOnly
                      rows={3}
                      onClick={(event) => event.currentTarget.select()}
                    />

                    <button
                      type="button"
                      className="payment-modal-copy-button"
                      onClick={handleCopyPixCode}
                    >
                      {copied ? '✓ Código copiado!' : 'Copiar código Pix'}
                    </button>
                  </div>
                </div>
                
              ) : (
                <p>Gerando QR Code...</p>
              )}
            </div>

            {/* <div className="payment-modal-copy-section">
              <label htmlFor="payment-pix-code">
                Ou copie o código Pix abaixo:
              </label>

              <textarea
                id="payment-pix-code"
                value={pixPayment.copyPaste}
                readOnly
                rows={3}
                onClick={(event) => event.currentTarget.select()}
              />

              <button
                type="button"
                className="payment-modal-copy-button"
                onClick={handleCopyPixCode}
              >
                {copied ? '✓ Código copiado!' : 'Copiar código Pix'}
              </button>
            </div> */}
          </section>
        ) : (
          <button
            type="button"
            className="payment-modal-submit"
            onClick={handlePay}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Gerando Pix...' : `Pagar ${formatPrice(finalPrice)}`}
          </button>
        )}
      </article>
    </section>
  );
}

export default PayamentModal;
