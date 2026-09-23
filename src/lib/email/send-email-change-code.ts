export async function sendEmailChangeCode({
  email,
  code,
}: {
  email: string;
  code: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NUBI_EMAIL_FROM;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  if (!from) {
    throw new Error("NUBI_EMAIL_FROM is not configured");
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
        subject: "Confirmation de votre nouvelle adresse email — NUBI",
        html: `
          <!DOCTYPE html>
          <html lang="fr">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>Confirmation email NUBI</title>
            </head>

            <body
              style="
                margin: 0;
                padding: 0;
                background: #f5f3ee;
                font-family: Arial, Helvetica, sans-serif;
                color: #1c1b1a;
              "
            >
              <div
                style="
                  max-width: 560px;
                  margin: 0 auto;
                  padding: 48px 24px;
                "
              >
                <div
                  style="
                    background: #1c1b1a;
                    padding: 28px;
                    text-align: center;
                  "
                >
                  <div
                    style="
                      color: #f5f3ee;
                      font-size: 30px;
                      letter-spacing: 8px;
                      font-weight: 600;
                    "
                  >
                    NUBI
                  </div>
                </div>

                <div
                  style="
                    background: #ffffff;
                    padding: 40px 32px;
                  "
                >
                  <h1
                    style="
                      margin: 0 0 16px;
                      font-size: 24px;
                      font-weight: 500;
                    "
                  >
                    Confirmez votre adresse email
                  </h1>

                  <p
                    style="
                      margin: 0 0 28px;
                      color: #666;
                      line-height: 1.6;
                    "
                  >
                    Utilisez le code ci-dessous pour confirmer votre
                    nouvelle adresse email associée à votre compte NUBI.
                  </p>

                  <div
                    style="
                      background: #f5f3ee;
                      padding: 22px;
                      text-align: center;
                      letter-spacing: 10px;
                      font-size: 32px;
                      font-weight: 700;
                    "
                  >
                    ${code}
                  </div>

                  <p
                    style="
                      margin: 28px 0 0;
                      color: #777;
                      line-height: 1.6;
                      font-size: 14px;
                    "
                  >
                    Ce code est valable pendant 10 minutes.
                    Si vous n'êtes pas à l'origine de cette demande,
                    vous pouvez ignorer cet email.
                  </p>
                </div>
              </div>
            </body>
          </html>
        `,
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Resend email-change error:",
      errorText,
    );

    throw new Error("Unable to send email change code");
  }
}