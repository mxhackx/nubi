export async function sendPasswordlessCode(
  email: string,
  code: string
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NUBI_EMAIL_FROM;

  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not configured"
    );
  }

  if (!from) {
    throw new Error(
      "NUBI_EMAIL_FROM is not configured"
    );
  }

  const response = await fetch(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Votre code de connexion NUBI",
        html: `
          <div
            style="
              font-family: Arial, sans-serif;
              max-width: 560px;
              margin: 0 auto;
              padding: 48px 24px;
              color: #0A0A0B;
            "
          >
            <div
              style="
                font-size: 32px;
                font-weight: 600;
                letter-spacing: 0.2em;
                margin-bottom: 40px;
              "
            >
              NUBI
            </div>

            <h1
              style="
                font-size: 28px;
                margin-bottom: 16px;
              "
            >
              Votre code de connexion
            </h1>

            <p
              style="
                font-size: 16px;
                line-height: 1.6;
              "
            >
              Utilisez le code ci-dessous pour vous
              connecter à votre espace NUBI.
            </p>

            <div
              style="
                margin: 32px 0;
                padding: 24px;
                background: #EEF3F7;
                text-align: center;
                font-size: 36px;
                font-weight: 700;
                letter-spacing: 10px;
              "
            >
              ${code}
            </div>

            <p
              style="
                font-size: 14px;
                color: #666;
                line-height: 1.6;
              "
            >
              Ce code expire dans 10 minutes.
            </p>

            <p
              style="
                font-size: 14px;
                color: #666;
                line-height: 1.6;
              "
            >
              Si vous n'avez pas demandé ce code,
              ignorez simplement cet email.
            </p>
          </div>
        `,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();

    console.error("RESEND_ERROR", error);

    throw new Error(
      "Failed to send passwordless email"
    );
  }
}